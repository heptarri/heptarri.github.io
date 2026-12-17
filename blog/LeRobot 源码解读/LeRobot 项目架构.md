# LeRobot 项目架构

LeRobot 的源码现在 GitHub 上开源：https://github.com/huggingface/lerobot

其根目录中有 `pyproject.toml`，这意味着可以通过 `uv` 进行包管理。利用 `uv sync` 进行同步后，类如 PyCharm 的 IDE 就可以进行顺利的变量跳转、构建调试及运行。

此时， LeRobot 的项目目录如下所示：

```
.
├── AGENTS.md
├── AGENT_GUIDE.md
├── AI_POLICY.md
├── CLAUDE.md -> AGENTS.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── MANIFEST.in
├── Makefile
├── README.md
├── SECURITY.md
├── conftest.py
├── docker
├── docs
├── docs-requirements.txt
├── examples
├── media
├── pyproject.toml
├── scripts
├── setup.py
├── src
├── tests
├── utils
└── uv.lock
```

其中，`AGENTS.md`、`AGENT_GUIDE.md`、`CLAUDE.md`、`AI_POLICY.md` 为人工智能读取设计，其余很多 markdown 文件为项目说明等，在此不再概述。

`tests/` 文件夹为Python 的测试套件，其内部文件架构和 `src` 为一一对应关系。其多余的 `mocks/` 和 `fixtures/` 为提供给其他测试文件的测试夹具和假实现。根目录的 `test_*.py` 和 `conftest.py` 覆盖了 CLI、Rollout、录制/推理暂停等场景。

`examples/` 文件夹为面向终端用户的教程脚本，按照使用场景分目录。其 `datasets/` 为造数据集，其余 `so100_to_so100_EE` 等为切实场景的示例。

`docs/` 为官方文档站的源码，`dockers/` 为容器景象的定义，`scripts/` 文件夹为仓库维护相关的脚本，`utils/` 为开发时用于静态检查的工具，`media/` 为文档用的素材，等等。

在 `src/lerobot` 中的是 LeRobot 的核心实现，其具体项目架构如下：

- `scripts/`： CLI 入口实现，对应 pyproject.toml 中 `[project.scripts]` 的 `lerobot-train`、`lerobot-eval`、`lerobot-record`、`lerobot-teleoperate`、`lerobot-rollout` 等。
- `configs/`： draccus 数据类配置；`train.py` 的 `TrainPipelineConfig`、`policies.py` 的 `PreTrainedConfig`，通过 `draccus.ChoiceRegistry` + `@register_subclass` 做多态选择。
- `policies/`： 每个策略一个子目录，统一继承 `pretrained.py` 的 `PreTrainedPolicy`；`factory.py` 惰性导入。
- `processor/`：数据处理流水线（`ProcessorStep` 注册表 + `DataProcessorPipeline`/`PolicyProcessorPipeline`）。
- `datasets/`： `LeRobotDataset` / `LeRobotDatasetMetadata`（episode 感知采样 + 视频解码）。
- `envs/`：Gymnasium 环境封装，`configs.py` 定义 `EnvConfig`，`factory.py` 建环境。
- `robots/`、`motors/`、`cameras/`、`teleoperators/` — 硬件抽象层。
- 训练/推理周边：`optim/`、`distributed/`、`rl/`、`rewards/`、`inference/`、`rollout/`、`streaming/`、`jobs/`、`annotations/`、`data_processing/`、`transforms/`、`model/`（运动学）、`common/`（控制/训练工具）、`templates/`（模型卡模板）、`transport/`（gRPC/Zenoh 通信）、`remote_inference/`（远程推理客户端/引擎）、`utils/`（含 `import_utils.py` 的可选依赖开关）。
- `lerobot_types.py`、`configs/types.py`： 核心类型别名与 feature 类型定义。
