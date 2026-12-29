---
title: 从 Hysteria2 迁移 VLESS-Reality 排障，到最终敲定 Trojan + BBR + Smux：一次完整的自建代理实战复盘
icon: network-wired
order: 2
date: 2026-11-18
category:
  - 技术笔记
tag:
  - sing-box
  - Trojan
  - Reality
  - BBR
---

在自建跨境代理服务时，最让人头疼的莫过于“服务器端口明明能通，客户端却一直显示 Timeout”。

本文记录了一次基于 **Docker 版 `sing-box`（Host 网络模式）+ Nginx 订阅托管 + Windows 客户端 Clash Verge Rev（Mihomo 内核）** 的完整架构演进与排障过程——从最初放弃受 UDP 限速困扰的 **Hysteria2**，转向 **VLESS + Reality** 遭遇连环握手报错，到最终切换 **Trojan + TLS 1.3** 并通过 **BBR + Smux** 完成延迟调优。文中所有 IP、域名与密钥均已做脱敏处理，可直接作为生产配置参考。

---

## 一、起点：为什么从 Hysteria2（hy2）切换到 VLESS + Reality？

最初的部署方案采用的是基于 UDP 的 **Hysteria2** 协议（容器名至今仍保留着 `singbox-hy2` 的历史印记）。虽然 Hysteria2 在理想网络下的吞吐量很高，但在实际日常使用中逐渐暴露出两个痛点：

1. **运营商 UDP QoS 限速与断流**：国内部分宽带与移动网络对跨境长连接的 UDP 流量存在严格的 QoS 丢包策略，高峰期频繁出现握手超时（`Timeout`）或断流。
2. **协议特征相对明显**：相比伪装成标准 HTTPS 流量的 TCP 协议，大流量的 QUIC/UDP 特征更容易受到中间链路干扰。

为了追求更稳定的 TCP 穿透能力与抗封锁伪装效果，决定将服务端核心协议从 **Hysteria2** 迁移至基于 TCP 的 **VLESS + Reality**，监听在 VPS 的 `8443` 端口（`443` 端口继续留给 Nginx 托管网页与 Clash 订阅文件）。

---

## 二、进阶排障：切换到 VLESS + Reality 后的五个连环坑点

修改完服务端配置并重启容器后，在本地 Windows PowerShell 中测试 TCP 端口连通性：

```powershell
Test-NetConnection -ComputerName 192.0.2.1 -Port 8443
# 输出：TcpTestSucceeded : True
```

物理链路与防火墙 100% 通畅，但无论是本地 Wi-Fi、手机热点还是同事的设备，在 Clash Verge Rev 中测速全部显示 `Timeout`。通过逐层抓取服务端日志与客户端运行时配置，先后排除了以下五个隐蔽问题：

### 1. `short-id` 格式规范与 YAML 隐式类型转换陷阱

Reality 协议的 `short-id` 必须是 **0～16 位偶数长度的十六进制字符串**（仅限 `0-9` 和小写 `a-f`），推荐通过 `openssl rand -hex 8` 生成。

* **隐蔽陷阱**：如果生成的 16 位字符串**恰好全为数字**（如 `5829104738291045`）或包含 **`数字+e+数字`**（如 `1234e567`），且在 YAML 中未加双引号，解析器会将其自动识别为整数或科学计数法浮点数，导致 Mihomo 内核在加载配置时直接报错：`proxy 0: invalid REALITY short ID`。
* **规范写法**：在 YAML 中必须强制使用双引号包裹：

```yaml
reality-opts:
  public-key: 你的PublicKey
  short-id: "ad684aa47ccac4e4"
```

### 2. `servername`（SNI）能否填写自己的真实域名？

* **技术上可行，但实战强烈不建议**。Reality 的核心原理是**借用大型科技网站（如 [www.microsoft.com](https://www.microsoft.com)、[www.apple.com](https://www.apple.com)）的真实 TLS 证书和指纹**进行“借壳伪装”。
* 如果填入个人域名，TLS 握手时明文传输的 SNI 会直接将个人域名与 VPS IP 绑定，丧失匿名性；同时若目标网站未开启 TLS 1.3 或 HTTP/2，握手会直接失败。日常使用建议优先选择大厂域名。

### 3. YAML 缩进错误导致的“静默更新失败”

当订阅 YAML 存在缩进不规范时（例如 `- name:` 顶格写 0 空格，而其下属性缩进 4 空格，或 `proxy-groups` 下的列表项未缩进），Clash Verge Rev 拉取订阅后会因校验不通过而**拒绝覆盖本地缓存**。界面上看似点击了刷新，实际内核仍在运行修改前的旧配置文件。

* **排查技巧**：刷新订阅前先暂时关闭“系统代理”（避免拉取订阅时走坏掉的节点陷入死循环）；若订阅域名接入了 Cloudflare，可在订阅 URL 后追加 `?v=1` 参数强制绕过 CDN 缓存。

### 4. Windows TUN 模式引发的 `unreachable network`

当 Clash 日志出现 `connectex: A socket operation was attempted to an unreachable network` 时，通常是因为本地电脑安装了 WSL、Hyper-V 或虚拟机，开启 TUN 模式后内核错误地将出站流量绑定到了虚拟网卡上。

* **解决方法**：排查阶段先关闭 TUN 模式、仅用系统代理测试；若需长期开启 TUN 模式，在 YAML 顶层显式锁定物理网卡名称（如 `interface-name: WLAN`）。

### 5. TLS 指纹的后量子密钥交换兼容性冲突

在通过 `openssl` 脚本数学验证服务端 `private_key` 与客户端 `public-key` 100% 配对后，查看 `sing-box` 实时日志仍发现大量毫秒级断连报错：

```text
inbound/vless[vless-in]: process connection from x.x.x.x: TLS handshake: REALITY: processed invalid connection
```

这是因为新版客户端内核在使用 `chrome` 指纹时，默认会在 TLS ClientHello 中优先发送后量子混合密钥交换（`X25519MLKEM768`），与部分版本 `sing-box` 的 Reality 握手解析存在兼容性冲突，导致服务端在 3～5 毫秒内直接拒收握手包。

| 阶段 / 报错特征 | 真实根因 | 解决方向 |
| --- | --- | --- |
| Hysteria2 频繁超时 | 跨境 UDP 流量遭遇运营商 QoS 丢包限速 | 迁移至基于 TCP 的代理协议 |
| `invalid REALITY short ID` | `short-id` 未加引号被 YAML 解析为数字/浮点数 | 在 YAML 中为 `short-id` 加上双引号 |
| 客户端仍运行旧配置 | YAML 缩进错误或系统代理死循环导致未拉取成功 | 修正缩进、关代理刷新并单击激活卡片 |
| `unreachable network` | Windows 虚拟网卡抢占 TUN 路由出口 | 关闭 TUN 模式或指定 `interface-name` |
| 3ms 内报 `processed invalid connection` | 密钥不匹配或 TLS 指纹后量子握手不兼容 | 核对密钥配对，或改用 Trojan + 真实证书 |

---

## 三、破局切换：改用 Trojan 协议（服务端完整配置详解）

既然服务器上已经通过 Nginx 和 Let's Encrypt 申请了正规受信任的 SSL 证书，与其继续折腾 Reality 的指纹兼容性，不如直接切换为 **Trojan（纯 TCP + 标准 TLS 1.3）**。Trojan 直接复用真实域名证书完成标准 TLS 握手，协议栈成熟、兼容性极高，且支持多用户隔离与多路复用。

### 1. 前置检查：确认端口与证书挂载状态

在修改配置前，先在 VPS 上确认以下三项基础设施条件：

* **端口规划**：宿主机的 `443` 端口已由 Nginx 占用，因此 `sing-box`（使用 `--network host` 模式）监听在 **`8443`** 端口（需确保云厂商安全组与系统防火墙已放行 TCP `8443`）。
* **容器目录挂载**：确认启动 `singbox-hy2` 容器时，已将宿主机的配置目录 `/data/sb-hy2` 挂载到容器内 `/etc/sing-box`，同时将宿主机的证书目录 `/etc/letsencrypt` 挂载到了容器内相同路径。
* **检查证书文件有效性**：

```bash
ls -l /etc/letsencrypt/live/proxy.example.com/fullchain.pem /etc/letsencrypt/live/proxy.example.com/privkey.pem
```

*(注意：`/etc/letsencrypt/live/` 下的文件通常是软链接，指向 `../../archive/` 目录。只要挂载了整个 `/etc/letsencrypt` 目录，容器内即可正常解析软链接读取真实证书。)*

### 2. 协议字段差异与备份原配置

在动手修改前，先对原有配置做好备份，避免回滚困难：

```bash
cp /data/sb-hy2/config.json /data/sb-hy2/config.json.reality.bak
```

从 VLESS 切换到 Trojan 时，服务端配置文件主要有 **3 处核心结构变化**：

1. **入站协议类型**：`type` 从 `"vless"` 改为 `"trojan"`。
2. **用户鉴权字段**：VLESS 的 `users` 数组使用 `"uuid"` 字段（且需要配置 `"flow": "xtls-rprx-vision"`）；而 Trojan 不使用 `flow`，其 `users` 数组改用 **`"password"`** 字段。**实战技巧**：可以直接把原用户的 UUID 字符串原封不动填入 `password`，这样所有同事的凭证无需重新生成。
3. **TLS 证书配置**：移除整个 `"reality"` 配置块，改为标准的 `"certificate_path"` 和 `"key_path"` 指向 Let's Encrypt 证书路径。

### 3. 完整的服务端 `/data/sb-hy2/config.json` 配置模板

以下是包含**多用户支持**与 `multiplex`（Smux 多路复用）的完整服务端配置：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "inbounds": [
    {
      "type": "trojan",
      "tag": "trojan-in",
      "listen": "0.0.0.0",
      "listen_port": 8443,
      "users": [
        {
          "name": "user001",
          "password": "your-uuid-password-001"
        },
        {
          "name": "user002",
          "password": "your-uuid-password-002"
        }
      ],
      "tls": {
        "enabled": true,
        "server_name": "proxy.example.com",
        "alpn": [
          "h2",
          "http/1.1"
        ],
        "certificate_path": "/etc/letsencrypt/live/proxy.example.com/fullchain.pem",
        "key_path": "/etc/letsencrypt/live/proxy.example.com/privkey.pem"
      },
      "multiplex": {
        "enabled": true
      }
    }
  ],
  "outbounds": [
    {
      "type": "direct",
      "tag": "direct"
    }
  ]
}
```

**关键参数说明：**

* **`listen: "0.0.0.0"`**：在 Host 网络模式下，直接监听宿主机所有 IPv4 网卡的 `8443` 端口（若需同时监听 IPv6 可改为 `"::"`）。
* **`users[].name`**：建议为每个同事设置独立的 `name` 标识，后续在 `docker logs` 中排查流量或连接异常时，日志会直接打印出具体是哪个用户名发起的请求。
* **`tls.alpn`**：显式声明支持 `h2` 与 `http/1.1`，使 TLS 握手特征与标准 HTTPS 网站保持一致。
* **`multiplex.enabled: true`**：开启服务端多路复用支持，允许客户端将多个并发 TCP 请求复用到同一条 TLS 连接中（需客户端同步开启 `smux`）。

### 4. 一键无损迁移脚本（自动保留原有全部用户）

如果配置文件里已经录入了几十位同事的 UUID，手动复制容易出错。可以直接在 VPS 上运行以下 Python 脚本，自动读取旧配置中的所有 `uuid`，无缝转换为 Trojan 的 `password` 并写入新配置：

```bash
python3 -c '
import json
path = "/data/sb-hy2/config.json"
with open(path, "r", encoding="utf-8") as f:
    old = json.load(f)
users = []
for u in old.get("inbounds", [{}])[0].get("users", []):
    pwd = u.get("uuid") or u.get("password")
    if pwd:
        users.append({
            "name": u.get("name", f"user_{len(users)+1:03d}"),
            "password": pwd
        })
cfg = {
    "log": {
        "level": "info",
        "timestamp": True
    },
    "inbounds": [
        {
            "type": "trojan",
            "tag": "trojan-in",
            "listen": "0.0.0.0",
            "listen_port": 8443,
            "users": users,
            "tls": {
                "enabled": True,
                "server_name": "proxy.example.com",
                "alpn": ["h2", "http/1.1"],
                "certificate_path": "/etc/letsencrypt/live/proxy.example.com/fullchain.pem",
                "key_path": "/etc/letsencrypt/live/proxy.example.com/privkey.pem"
            },
            "multiplex": {
                "enabled": True
            }
        }
    ],
    "outbounds": [
        {
            "type": "direct",
            "tag": "direct"
        }
    ]
}
with open(path, "w", encoding="utf-8") as f:
    json.dump(cfg, f, indent=2, ensure_ascii=False)
print(f"成功迁移 {len(users)} 个用户配置")
'
```

### 5. 语法校验、容器重启与生效验证（关键收尾）

**特别注意：`sing-box` 不会自动热加载配置文件**，修改完 `config.json` 后如果不重启容器，内存里运行的依然是旧配置。

1. **先校验 JSON 语法与路径合法性（避免配置写错导致容器反复崩溃重启）**：

   ```bash
   docker exec singbox-hy2 sing-box check -c /etc/sing-box/config.json
   ```

   *(若证书路径不存在或 JSON 缺少逗号，此命令会直接指出具体行号；无任何输出即代表校验通过。)*

2. **重启容器使新配置生效**：

   ```bash
   docker restart singbox-hy2
   ```

3. **验证端口监听与运行日志**：

   ```bash
   ss -tlnp | grep 8443
   docker logs --tail 15 singbox-hy2
   ```

   当终端输出 `inbound/trojan[trojan-in]: tcp server started at [::]:8443` 且无 `FATAL` 或 `ERROR` 报错时，说明服务端已成功切换并处于就绪状态。

4. **长期运维提示（证书自动续期联动）**：

   Let's Encrypt 证书每 90 天自动续期一次。为了防止证书更新后 `sing-box` 仍持有旧证书导致过期报错，建议在 Certbot 续期配置中加入重启钩子：

   ```bash
   certbot renew --deploy-hook "docker restart singbox-hy2"
   ```

---

## 四、性能调优：开启 TCP BBR 与客户端 Smux 配置

切到 Trojan 后链路虽然通了，但 Clash Verge 的首次测速延迟在 `500ms` 左右。

需要明确的是，Clash 的 URL Test 测速并非单纯的 ICMP `ping`，而是“新建 TCP 连接 + 完成 TLS 1.3 握手 + 请求远程测试接口”的总耗时（约等于 2.5～3 个往返延迟 RTT）。对于物理往返本身在 `160ms～200ms` 的美西线路而言，冷启动测出 `450ms～500ms` 属于正常现象。

为了降低实际浏览网页时的首包等待时间，进一步实施了两项核心优化：

### 1. 开启 Linux 内核 TCP BBR 拥塞控制

跨境链路一旦出现轻微丢包，系统默认的 `cubic` 算法会大幅降速并引发重传排队。在 VPS 上启用 `fq` 队列与 `bbr` 算法以提升弱网吞吐稳定性：

```bash
echo "net.core.default_qdisc=fq" >> /etc/sysctl.conf
echo "net.ipv4.tcp_congestion_control=bbr" >> /etc/sysctl.conf
sysctl -p
# 验证输出是否为 bbr：
sysctl net.ipv4.tcp_congestion_control
```

### 2. 客户端订阅文件 `/var/www/clash-sub/proxy.yaml` 完整模板

服务端在第三步已经开启了 `"multiplex": { "enabled": true }`，客户端订阅文件中也必须同步启用 `smux` 才能建立持久化复用隧道。

*(注：`server` 直接填写 VPS IP 可绕开域名可能开启的 Cloudflare CDN 代理干扰，同时通过 `sni` 正常完成证书域名校验。)*

```yaml
port: 7890
socks-port: 7891
allow-lan: true
mode: rule
log-level: info
proxies:
  - name: 美西节点
    type: trojan
    server: 192.0.2.1
    port: 8443
    password: your-uuid-password-001
    sni: proxy.example.com
    udp: true
    skip-cert-verify: false
    smux:
      enabled: true
proxy-groups:
  - name: 🚀 Proxy
    type: select
    proxies:
      - 美西节点
      - DIRECT
rules:
  - IP-CIDR,192.168.0.0/16,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT
  - IP-CIDR,172.16.0.0/12,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,🚀 Proxy
```

开启 BBR 与双端 Smux 后，客户端与 VPS 之间会维持一条持久化的加密长连接，后续所有并发网页请求直接复用隧道，单次请求延迟顺利回落至 **1 个 RTT** 水平，网页加载与接口响应明显丝滑。

---

## 五、排障心得与架构选型建议

回顾从 Hysteria2 到 VLESS-Reality 再到 Trojan 的完整迁移历程，自建代理排障最有效的方法论是“由外向内、逐层剥离”：先用 `Test-NetConnection` 验证物理端口连通性，再通过 `docker logs` 观察请求是否真正抵达服务端容器，最后核对客户端实际加载的运行时配置与 TLS 握手细节。

在协议选型上，如果网络环境对 UDP 限速严重，应果断切回 TCP 协议栈；而对于手中已经持有域名和正规 SSL 证书的服务器而言，**Trojan + TLS 1.3** 配合 **TCP BBR** 与 **Smux 多路复用**，在客户端兼容性、抗干扰能力以及网页并发响应速度上依然是最省心、最稳健的组合。
