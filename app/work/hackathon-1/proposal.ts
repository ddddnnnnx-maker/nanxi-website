// The competition proposal is supplemented by the team’s post-event update on slide 8.
export type Slide = {
  label: string;
  title: string;
  intro: string;
  context?: string;
  rows: [string, string][];
  followUp?: { title: string; intro: string; rows: [string, string][] };
};

const zh: Slide[] = [
  {
    label: "比赛背景　/　2026 知乎黑客松 · 第二期",
    title: "从阅读一个答案，到自己问出答案",
    intro: "我们是五人团队「刘看山跑死马」。这次参加知乎黑客松，我们选择了「跨次元游乐场」主题，想把知乎最熟悉的问答，做成一局读者能亲自参与的推理游戏。",
    context: "知乎积累了大量知识、故事与经验。读者往往直接看到结论，却很少有机会先提出假设、验证判断，再形成自己的解释。我们想把这个过程留给读者。",
    rows: [
      ["知乎上的一个问题", "同样的绿豆，为什么一锅汤是绿色，另一锅却偏红？"],
      ["把问题改成一局推理", "先给出这个现象，暂时藏起解释。读者自己决定先问什么，再根据刘看山的判断，逐步找出影响汤色的条件。"],
    ],
  },
  {
    label: "用户痛点　/　为什么选择海龟汤",
    title: "海龟汤让人主动提问，但谁来主持？",
    intro: "海龟汤把信息拆成两部分。玩家先读到一段有疑点的「汤面」，掌握真相的主持人保留「汤底」。玩家只能通过提问，一步步补全缺失的信息。",
    context: "这种玩法恰好把阅读中容易跳过的思考过程变成了游戏规则。难点在于，每一局都需要有人熟悉答案、听懂不同问法，还要控制透露多少信息。",
    rows: [
      ["参与门槛", "让 AI 主持人刘看山随时接手，读者一个人也可以开局，无需等待真人主持。"],
      ["互动深度", "每次反馈都要求玩家重新审视假设，决定继续追问，还是换一个方向。"],
      ["主持成本", "由 AI 理解自然语言、识别同义重复、评估最终解释，减轻出题者逐轮组织游戏的负担。"],
    ],
  },
  {
    label: "产品方案　/　两类内容",
    title: "同一种问法，两种推理目标",
    intro: "《看山有碗汤》把适合推理的故事和知识改编成题目。故事题追问人物行为背后的原因，知识题追问一个现象成立的条件。",
    context: "两类题共用一套主持规则。玩家要把提问得到的信息组织成一个说得通的解释。",
    rows: [
      ["人物故事　/　自己取走自己的快递", "我一下午都在开视频会议，监控里却有人穿着和我一样的绿恐龙睡衣取走了快递。故事中省略了哪段情节？"],
      ["知识推演　/　变色的绿豆汤", "相同的绿豆，煮出来的汤为什么有红有绿？玩家需要比较实验条件、辨析概念，找出变化与结果之间的因果关系。"],
    ],
  },
  {
    label: "核心体验　/　一局游戏",
    title: "六次有效提问，怎样拼出完整解释？",
    intro: "玩家每次只能验证一个猜想。随着已知条件增加，问题逐渐收窄，最后由玩家用自己的话串起证据。",
    context: "刘看山贯穿读题、提问和复盘。界面把题面、主持反馈和线索放在一起，让玩家专注于接下来该问什么。",
    rows: [
      ["阅读汤面", "先看到信息不完整的故事或知识情境，从疑点出发提出假设。"],
      ["提出问题", "每局最多六次有效提问。可打字，也可在浏览器支持时用语音转文字，编辑后发送。"],
      ["获得判断", "主持人回答「是」「否」「部分正确」或「不相关」。有效但不相关的问题计一次，重复、资料不足或不合规则的输入不扣次数。"],
      ["整理线索", "已确认的概念汇入线索板。同一概念合并展示，保留与原问题的关联。"],
      ["提交推理", "玩家用自己的话解释真相，也可以选择直接揭晓汤底。"],
      ["查看复盘", "查看汤底与关键事实的覆盖情况。问答证据充足时，生成本局 LiuBTI 推理风格反馈。"],
    ],
  },
  {
    label: "AI 场景价值　/　模型与程序的分工",
    title: "主持人知道答案，怎样才能不剧透？",
    intro: "同一个猜想，有人用口语问，有人用否定句问。只看关键词，很难判断两句话是不是同一个意思，也很难判断玩家到底猜对了哪一部分。",
    context: "我们把语义理解交给 DeepSeek，把次数计算、会话校验、线索合并和输出格式校验交给程序。模型输出无法确认时，本局进度保持不变。",
    rows: [
      ["听懂不同表达", "识别口语、省略、否定句和同义表达。换个说法重复验证同一猜想时，保留玩家的提问机会。"],
      ["控制信息边界", "只回答玩家问到的事实。资料不足就说明无法判断。猜想部分正确时，线索卡也不能标出究竟哪一半正确。"],
      ["评估完整解释", "按语义判断答案覆盖了哪些关键事实。简短但准确的解释可以得分，堆叠关键词不能代替因果解释。"],
    ],
  },
  {
    label: "创新点　/　线索板与 LiuBTI",
    title: "答对之外，玩家还能回看自己怎样思考",
    intro: "线索板把对话中已经确认的概念整理成可拖动的卡片。相同线索会合并或升级，玩家可以回到产生它的那次提问，检查推理还缺哪一环。",
    context: "揭晓后，评分说明答案覆盖了哪些关键事实。LiuBTI 则从本局问答中提取证据，描述玩家的提问倾向。",
    rows: [
      ["四个观察方向", "从细节还是全局切入？广探还是深挖？偏向求证还是排除？保留多种可能还是尽早定案？"],
      ["证据不足就留白", "每个维度至少需要两条问答作为依据。结果只描述这一局的表现，不用于判断稳定人格或作心理测评。"],
    ],
  },
  {
    label: "知乎生态　/　应用设想与验证",
    title: "揭晓之后，怎样把读者带回原回答？",
    intro: "如果推理让读者对某个细节产生了新的问题，揭晓汤底就可以成为继续阅读的起点。我们在提案中列出了三个需要验证的方向。",
    context: "这些是后续规划。比赛 Demo 尚未接入知乎内容库，也没有证据证明它已经提升了理解、留存或阅读回流。",
    rows: [
      ["读者　/　知识内容互动化", "获得授权后，把适合推理的知识改编成题目。揭晓后，读者能否独立解释关键知识，过一段时间还记得吗？"],
      ["创作者　/　内容延展", "为创作者提供题目结构与主持配置。比较制作一道题、组织一场互动所需的时间和精力。"],
      ["社区　/　内容发现与回流", "在汤底旁关联原回答和延伸阅读，观察玩家是否愿意继续阅读，能否围绕原内容产生有质量的讨论。"],
    ],
  },
  {
    label: "项目进展　/　从比赛原型到产品研发",
    title: "可试玩的推理游戏",
    intro: "我们完成了一个网页 Demo，用五道人物故事题和四道知识题，验证刘看山能否独立主持一局海龟汤。",
    rows: [
      ["跑通一局推理", "玩家用文字或语音提问，最多六次。刘看山根据题目资料作答，线索板合并已确认的信息。"],
      ["给出推理反馈", "揭晓后，系统按关键事实评估玩家的解释。证据充足时，LiuBTI 还会回顾这一局的提问方式。"],
      ["验证判题规则", "13 项本地自动化测试通过。我们也用 DeepSeek 实测了正常判题、重复提问和信息不足时的计次。"],
    ],
    followUp: {
      title: "面向知乎的主持人 Agent",
      intro: "赛后，知乎产业团队主动联系了我们，这项功能随后进入产品研发。我们负责开发主持人 Agent，把选文、出题和答问的要求写成可检验的规则。",
      rows: [
        ["选文　哪些文章适合改编？", "我们为 Agent 制定选文标准，检查文章里有没有值得追问的疑点，原文是否提供了足以解释疑点的事实。"],
        ["出题　生成的段落能当汤面吗？", "我们检查生成的段落能否让玩家找到提问的切入点，是否保留了推理所需的信息，又没有提前泄露汤底。"],
        ["答问　什么时候答「否」？", "题目事实与猜想矛盾时答「否」，问题与谜底无关时答「不相关」。我们引入 JEV 评判模型复核回答，据此调整判断规则、重构主持流程。"],
      ],
    },
  },
  {
    label: "实施计划　/　参赛提案原定顺序",
    title: "怎样判断玩家真的理解了？",
    intro: "除了游玩时长，我们更关心玩家能否在揭晓后解释关键知识，是否愿意继续参与。比赛提交时还没有规模化用户数据。",
    context: "提案按以下顺序安排验证。前两步检查判题与玩法，后两步面向比赛演示和知乎内容接入。",
    rows: [
      ["稳定核心判题", "人工标注否定、同义重复、多问、歧义、未知和部分正确的用例。对比模型与人工判断，记录准确率、异常率、误扣次数和线索泄露。"],
      ["验证首次体验", "邀请新用户完整试玩，观察规则理解、线索使用和提交行为，记录完成情况、卡住的位置和反馈。"],
      ["准备比赛演示", "各选一道故事题和知识题，固定演示路径，检查运行环境、准备备用录屏，完整演练到复盘。"],
      ["探索生态接入", "获得授权后尝试改编内容、关联来源和配置主持规则，验证制作成本、阅读回流与内容准确性。"],
    ],
  },
];

const en: Slide[] = [
  {
    label: "Competition　/　Zhihu Hackathon 2026 · Round 2",
    title: "What if readers could ask their way to an answer?",
    intro: "Our five-person team, 刘看山跑死马, entered the Cross-dimensional Playground track of the Zhihu Hackathon. We wanted to turn the platform’s familiar question-and-answer format into a puzzle readers could play.",
    context: "Zhihu holds a wealth of knowledge, stories and personal experience. Readers often see a conclusion before they have a chance to form a hypothesis, test it or build an explanation of their own.",
    rows: [
      ["A question on Zhihu", "How can the same mung beans produce green soup in one pot and red soup in another?"],
      ["The same question as a puzzle", "Show the surprising result and withhold the explanation. Readers decide what to ask first, then use Liu Kanshan’s replies to isolate the conditions that affect the colour."],
    ],
  },
  {
    label: "User needs　/　Why lateral thinking puzzles",
    title: "Who hosts the game?",
    intro: "A lateral thinking puzzle divides information between the player and the host. The player reads an incomplete story. The host knows the solution and reveals information only in response to questions.",
    context: "This makes the reasoning that readers often skip part of the rules. It also requires a host who knows the answer, understands different phrasings and can judge how much to disclose.",
    rows: [
      ["Access", "With Liu Kanshan as an AI host, a reader can play alone at any time."],
      ["Participation", "Each reply gives players a reason to rethink their assumptions and decide whether to dig deeper or change direction."],
      ["Hosting effort", "AI interprets questions, spots repeated ideas and evaluates final explanations, reducing the work a human host would need to do."],
    ],
  },
  {
    label: "Product concept　/　Two kinds of content",
    title: "One set of rules, two kinds of reasoning",
    intro: "We adapt stories and knowledge into playable mysteries. Story puzzles ask why a person acted a certain way. Knowledge puzzles ask what makes an observation possible.",
    context: "Both use the same host. Players need to connect the evidence they have gathered into a coherent explanation.",
    rows: [
      ["Story　/　The parcel", "I spent all afternoon on a video call. The security camera shows someone in my green dinosaur pyjamas picking up my parcel. What happened in between?"],
      ["Knowledge　/　Mung bean soup", "Why can the same beans produce red or green soup? Players compare conditions, distinguish concepts and connect a change to its effect."],
    ],
  },
  {
    label: "Core experience　/　One round",
    title: "Six questions to build an explanation",
    intro: "Players test a hypothesis with each question. Every reply narrows the possibilities until they can connect the evidence in their own words.",
    context: "Liu Kanshan guides the player from the first clue to the recap. The interface brings the prompt, the host’s replies and the evidence together.",
    rows: [
      ["Read the puzzle", "An incomplete story or an unusual observation gives the player a place to start."],
      ["Ask a question", "Up to six valid questions per round. Type, or edit a voice transcript in supported browsers."],
      ["Get a ruling", "Yes, no, partly right or unrelated. An unrelated question counts. Repeats, invalid inputs and questions with insufficient evidence cost no turns."],
      ["Organise clues", "Confirmed concepts appear on the board. Related clues merge and stay linked to their original questions."],
      ["Submit a theory", "Explain what happened in your own words or reveal the solution directly."],
      ["Review", "Compare the explanation with key facts. When enough evidence exists, LiuBTI describes how you reasoned."],
    ],
  },
  {
    label: "AI hosting　/　Model and program",
    title: "How does a host avoid spoilers?",
    intro: "Players can phrase the same idea as a casual remark or a negative question. Keywords alone cannot tell whether the meaning changed or how much of a guess is correct.",
    context: "DeepSeek interprets language. Code counts turns, validates sessions, merges clues and checks output formats. An unconfirmed response leaves the round unchanged.",
    rows: [
      ["Interpret meaning", "Recognise informal language, omissions, negatives and paraphrases. Rewording a previous question should not cost a turn."],
      ["Control disclosure", "Answer only what was asked. Acknowledge missing evidence. If a theory is partly right, the clue card must keep which part secret."],
      ["Evaluate explanations", "Assess the meaning of the key facts covered. Accept a concise, accurate explanation and guard against strings of disconnected keywords."],
    ],
  },
  {
    label: "Design decisions　/　Clue board and LiuBTI",
    title: "How did you reach that answer?",
    intro: "The board turns confirmed concepts into movable cards. Related cards merge or gain detail. Players can revisit the question behind a clue and spot gaps in the explanation.",
    context: "The score shows which facts the explanation covered. LiuBTI draws on evidence from the questions to describe how the player approached this round.",
    rows: [
      ["Four dimensions", "Details or the big picture? Explore or dig deeper? Confirm or eliminate? Keep options open or decide early?"],
      ["Leave gaps when unsure", "Each dimension needs at least two exchanges as evidence. This is feedback on one round, with no claim to assess personality."],
    ],
  },
  {
    label: "Zhihu ecosystem　/　Proposed applications",
    title: "Where does a reader go after the reveal?",
    intro: "A puzzle may leave the reader curious about a detail. That curiosity could lead back to the original answer. The proposal identifies three opportunities to test.",
    context: "These are proposals. The competition demo had no Zhihu content integration or measured effects on understanding, retention or follow-up reading.",
    rows: [
      ["Readers　/　Interactive knowledge", "Adapt suitable material with permission. Can readers explain the idea after the reveal and remember it later?"],
      ["Creators　/　New formats", "Offer a puzzle structure and hosting settings. Compare the time and effort needed to create and run a session."],
      ["Community　/　Further reading", "Connect the reveal to the original answer and related material. Check whether players read further and contribute meaningful discussion."],
    ],
  },
  {
    label: "Project progress　/　From prototype to product development",
    title: "A playable puzzle game",
    intro: "We built a web demo with five story puzzles and four knowledge puzzles to test whether Liu Kanshan could host a full round independently.",
    rows: [
      ["A complete round", "Players ask up to six questions by text or voice. The host consults the case notes and the board merges confirmed clues."],
      ["Feedback on reasoning", "The score reflects which facts the player explained. With enough evidence, LiuBTI also reviews their questioning style."],
      ["Testing the rules", "13 local automated tests passed. We also tested DeepSeek on standard rulings, repeated questions and inconclusive turns."],
    ],
    followUp: {
      title: "A host agent for Zhihu",
      intro: "Zhihu’s industry team contacted us after the hackathon. The feature entered product development, and we took on the host agent, defining how it should select articles, write puzzles and answer questions.",
      rows: [
        ["Which articles work as puzzles?", "We defined criteria for finding a mystery worth investigating and checking that the article contains enough facts to explain it."],
        ["Does the prompt work?", "We review generated passages for a clear starting point and enough clues to reason from, without giving away the solution."],
        ["When should the host say no?", "A guess that contradicts the facts gets “no”. A question unrelated to the solution gets “irrelevant”. We added JEV, a dedicated evaluation model, to review replies and guide changes to the rules and hosting workflow."],
      ],
    },
  },
  {
    label: "Implementation plan　/　Original proposal",
    title: "How would we know if players understood?",
    intro: "Alongside play time, we wanted to see whether players could explain the core idea after the reveal and wanted to play again. We had no large-scale user data at submission.",
    context: "The proposal prioritised reliable rulings and usability before the competition walkthrough and platform integration.",
    rows: [
      ["Stabilise rulings", "Label negatives, repeats, multiple questions, ambiguity, unknowns and partial matches. Track accuracy, exceptions, lost turns and spoilers against human judgements."],
      ["Test first use", "Observe new players learning the rules, using clues and submitting answers. Record completion, sticking points and feedback."],
      ["Rehearse the demo", "Choose one story and one knowledge puzzle, check the environment, record a backup and rehearse both through the recap."],
      ["Explore integration", "With permission, test adaptation, source links and creator settings. Measure cost, follow-up reading and accuracy."],
    ],
  },
];

export const proposal = { zh, en };
