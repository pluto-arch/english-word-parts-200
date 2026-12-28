# 拆词记 · 236 张英语词根词缀卡

- 45 张前缀、50 张后缀、141 张词根；每张有双语例句。卡面先显示 3 个例词，补充词可以展开或搜索。
- 蓝色标前缀、橙色标后缀、绿色标词根。选前缀、后缀、词根或收藏后，左右滑动，一次换一张，不用翻页。电脑可用方向键或「上一张 / 下一张」。支持搜索、收藏和翻卡复习。
- 纯静态页面，不会把收藏或复习进度上传。进度保存在当前浏览器内，不跨浏览器、域名或设备同步。
- 卡片用于构词练习，选词按生活、工作和学习场景实用性，不是严格词频排名。

## 本地打开
用浏览器打开 `index.html`，或者在此目录运行 `python3 -m http.server 8000` 后打开 `http://localhost:8000`。

## GitHub Pages
在 Settings → Pages 选择 Deploy from a branch，源设为 `main`、`/(root)`。不需要依赖、构建流程或密钥。

## 词根增补
涵盖三张参考图的 60 组条目；选择「词根」时优先展示图中的卡片和例词。已有同源词并入原卡并保留卡片 ID；同形但来源或意义不同的词分开记（如表示「独自」与「太阳」的 sol）。
词源辨析参考：[Oxford: attest](https://www.oxfordlearnersdictionaries.com/us/definition/english/attest)、[American Heritage: detest](https://ahdictionary.com/word/search.html?q=detest)、[Merriam-Webster: spark](https://www.merriam-webster.com/dictionary/spark)。

## 图片词根 · 分级拆词版
- 66 张相关词根卡补充约 10 个词或常用搭配。较窄词族不强凑；难拆的借词注明「词源联想」。现有收藏 ID 和双语例句保留。
- 高中基础、四级进阶、六级拓展是本站学习顺序，不是官方考试词表。选词说明参考 [Oxford 核心词表方法](https://www.oxfordlearnersdictionaries.com/about/wordlists/oxford3000-5000)，站内标签不等于 CEFR 等级或经统计的口语频率。六级拓展每张最多 2 项。

## 美式音标
- 236 张卡的 1,149 条例词记录（1,118 个不同的词或短语）均附美式 IPA。部分词按词性分别显示，如 project、record。音标采用宽式标音，不展开连读、弱读变化或所有地域变体。搭配按单词读音拼接。例句朗读仍用浏览器的 en-US 语音。
- 基础词音来自 [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict/tree/74790861f652b15e4ac49015a90074ad62a27690)，已从 ARPABET 转为宽式 IPA，并补充缺词和常见异读；详见 [CMUdict 许可](CMUDICT-LICENSE.txt)。词性异读参考 [Cambridge: project](https://dictionary.cambridge.org/pronunciation/english/project) 和 [record](https://dictionary.cambridge.org/pronunciation/english/record)。

## 英文释义版
- 全部 236 张卡的词根／词缀释义、1,149 条例词与搭配释义、拆词成分和构词联想改用简单英文；按原有义项撰写短解释，不要求认识较难的近义词。
- 保留双语例句、口语搭配、分级标签、IPA 和卡片 ID。原中文释义只作为搜索关键词，不在卡面或复习答案显示。
- 音标校对：修正 claim a refund 的名词重音，以及 simulate、illuminate 的动词词尾读音。

## IT 英语场景版
- 全部 236 张卡的主例句和 66 条口语用法已改写为简短的 IT、软件开发、游戏开发、项目沟通及软件应用场景，并配套中文例句翻译；不改原有词库、简单英文释义、音标和收藏复习 ID。
- 搜索优先展示精确词根或例词匹配；精确匹配补充词时自动展开该词所在的分级词汇，保留原释义及中文关键词搜索。

## 逐词例句版
- 1,149 条例词与短语记录，每条均添加独立 IT 相关简短英文例句，紧跟英文释义和拆词提示，支持浏览器逐句朗读。原有双语句子及工作口语保留；重复的主句直接显示在相应词条下。
- 每张卡默认展示三个词条；展开可见全部补充词及其例句，翻卡后也可展开。词根词缀着色、IPA、搜索、收藏与复习进度不变。


## 词族导图版
- 141 张词根卡默认展示词族导图，按常用动词（无自然动词时由名词或形容词出发）组织构词及语义相关的名词、形容词、副词和搭配。共 328 组、908 个教学节点（包括同一拼写不同词性／义项）；每个节点有简明英文释义、美式 IPA 和独立例句，点击节点可朗读例句。新增音标以已注明的 CMUdict 固定版本为基础，少数缺词和异读手动补充。
- 词族关系为教学关联，不宣称所有连线都是直接派生关系或动作必然导致的结果。保留旧词根例词、前后缀、原卡、搜索（支持新增词形）、翻卡复习和收藏进度，卡片 ID 与浏览器存储键不变。
- 示例直达：`?root=h08&word=inform`（保持原词根顺序及左右换卡）。
