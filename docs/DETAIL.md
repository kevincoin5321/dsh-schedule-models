# 模型时段 / Model hours

点击左侧栏底部的「模型时段」。首次加载会预选空闲 DeepSeek（优先沿用 DSH 默认模型）和高峰 Qwen（`qwen4-35b-a3b`）；两个下拉框可分别更换后保存。规则默认关闭，确认模型后打开「启用自动切换」即可。关闭开关只停止调度，不撤回当前会话的模型。

高峰：北京时间（UTC+08:00）周一至周五且不是法定节假日，09:00–12:00 和 14:00–18:00。这是左闭右开区间。其余时间均为空闲，包括周末、调休上班的周末和法定节假日全天。

使用 DSH 的会话选模功能，实际改变会话可见的模型；不会生成临时模型回退，也不替换 DSH 全局默认模型或辅助模型。每轮请求进行前检查，并在时段边界及打开应用时更新已加载的用户会话。进行中的一轮不中断。若当前模型变为不可用，显示错误而不改投其他模型。

2022–2027 年全国放假安排以中国政府网通知为准。内置的 2028 及以后年份仅按周末与工作日判断，并在界面提示；不能视作已载入法定节假日。本插件不包含地方民族节假日或单位额外假期。

[2027 年放假安排](https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm) ·
[2026 年放假安排](https://www.gov.cn/gongbao/2025/issue_12406/202511/content_7048922.html) ·
[2025 年](https://www.gov.cn/gongbao/2024/issue_11726/202411/content_6989767.html) ·
[2024 年](https://www.gov.cn/gongbao/2023/issue_10806/202311/content_6913823.html) ·
[2023 年](https://www.gov.cn/gongbao/content/2023/content_5736714.htm) ·
[2022 年](https://www.gov.cn/gongbao/content/2021/content_5651728.htm)

设置保存在 DSH 数据目录的 `schedule-models/preferences.json`，不读写提供方密钥。
