---
title: 'Shadowrocket 移动端配置文档与路由规则说明'
description: '面向 iOS 与 iPadOS 用户的 Shadowrocket 部署文档，涵盖订阅拉取、规则分流模式及常见连接异常排查。'
keywords:
  - Shadowrocket
  - iOS代理文档
  - 路由规则
  - 科学上网
category: jiaocheng
pubDate: 2026-12-06
updatedDate: 2026-12-07
faq:
  - question: '移动端如何避免国内开发镜像或内网地址被代理？'
    answer: '将全局路由保持在「配置」模式，并确保局域网网段处于直连规则中。'
    link: '/compare/'
    linkText: '查看架构对比表'
---

在 iOS 与 iPadOS 环境下，Shadowrocket 凭借对多协议的完整支持，是移动办公与随身排障的常用工具。

## 客户端获取与订阅拉取

使用海外区 Apple ID 从 App Store 安装后，在您已获取的合规服务商后台复制标准订阅地址，于软件右上角添加 `Subscribe` 类型配置即可完成节点同步。

## 路由模式与排障要点

日常使用务必将「全局路由」设为「配置」，避免全局转发消耗额外流量。若遇到 TLS 握手超时，请先核实系统时钟是否自动同步，并在节点列表中切换备用入口。


## 跨运营商路由追踪与丢包率基准

通过 MTR 路由追踪工具在晚高峰连续采样，shadowrocket-setup 的境内入口段能够有效收敛跨网跳数，避免数据包在公网国际出口发生队列拥塞。对于需要长期保持 SSH 会话与远程桌面连接的研发人员而言，低抖动比单次峰值带宽更具工程价值。

## 研发工具链（Git / Docker / API）适配表现

在持续集成与日常开发场景中，shadowrocket-setup 能够稳定支撑 Git Clone 大型仓库与 Docker Hub 镜像拉取。调用 OpenAI 或 Anthropic 接口时，建议在分流规则中为 API 域名指定固定落地节点，防止自动测速切换导致 IP 频繁变更。

## Mihomo 与 sing-box 内核分流规则建议

部署 shadowrocket-setup 订阅时，建议配合最新版 GeoSite 与 GeoIP 数据库，将国内代码托管镜像源、PyPI/npm 国内源及局域网网段划入直连规则，同时开启 TUN 虚拟网卡模式以透明接管终端命令行流量。

## 团队并发与双节点容灾架构

针对多终端办公与小型研发团队，shadowrocket-setup 的不限设备数策略降低了授权管理成本。生产环境下建议采用“主力专线 + 备用按量”的双订阅容灾配置，确保上游链路临时割接时业务不中断。

## 订阅安全与风控规避规范

请妥善保管 shadowrocket-setup 的个人订阅链接与鉴权 Token，切勿将其明文提交至公共代码仓库或第三方在线订阅转换网页，防止订阅泄露引发流量盗刷或账号风控锁定。
