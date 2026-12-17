# LeRobot 概述

Lerobot 是 Huggingface 维护的开源机器人学习框架，目标是为真实机器人提供一套模型+数据集+工具链的 PyTorch 实现，通过复用流水线的方式增加机器人基础设施的通用性。LeRobot 本身不提出任何新模型，而是面向端到端机器人学习的一套工程基础框架。

在机器人和机械臂的端到端学习开发中，有一系列碎片化的工程问题。由于硬件不同，机器人的电机、相机、夹爪有不同的 SDK 和控制方式；手柄、键盘、主从臂、VR 等遥操作输入方式各异，导致输入位姿等方式各异；视频和关节状态动作时间戳难以对齐，格式不兼容；各类模型如 ACT、Diffusion 等依赖不同、配置不同、batch 格式不同；部署设备 GPU 和控制主机不同…… LeRobot 的目的是通过一系列架构设计和流水线设计，让他们能够复用、统一起来。

LeRobot 通过 Robot 类将底层硬件差异屏蔽，统一硬件连接、读取 observation 、发送 action 三个动作。官方 mainline 中原生支持 SO100/101、Unitree G1、Koch 等主流机械臂，支持手柄、键盘、手机等遥操作设备。设备可以通过插件自动识别，可以通过参数设置。

LeRobot 通过 LeRobotDataset 将视觉数据存储为同步 mp4 或图像，将状态、动作等结构化数据存储为 Parquet。其通过 Hugginface 平台共享数据和模型，支持对数据 episode 删除、索引比例切分、增删 features、多个数据集合并等。其一定程度上实现了数据集的通用性。

在策略库方面，LeRobot 采用纯 PyTorch 实现。其针对模仿学习、强化学习、VLA、世界模型、奖励模型等均提供了众多主流模型，如 ACT、Diffusion、TDMPC、pi0、Cosmos3、SARM 等等。用户可以通过一条 cli 命令实现调用。

LeRobot 提供基于 LIBERO、MetaWord 等 benchmark 的评估，也支持将策略部署到硬件并进行纠错，纠错数据支持回灌。

在 [LeRobot 项目架构](LeRobot%20项目架构.md) 中，笔者将会对其项目架构进行阐述。