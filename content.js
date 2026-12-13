/* ============================================================
   主页的全部内容都在这个文件里。改这里就行，不用碰其他文件。

   - 文字里可以用 **两个星号** 加粗，用 *一个星号* 变斜体，用 [文字](网址) 插入链接。
   - 用 {方向id|文字} 把几个字染成某个研究方向的颜色，比如 {agents|agents}；方向 id 就是下面 themes 里的 id。
   - 某一节的列表留空（比如 news: []），那一节就不会显示。
   ============================================================ */

window.SITE = {
  name: "Wenrui Bao",
  altName: "",                                     // 名字旁边的小字，比如中文名；不需要就留空
  authorName: "Wenrui Bao",                        // 论文作者列表里你的写法，用来高亮自己
  // 照片：把你的照片放进 homepage 这个文件夹，命名为 photo.jpg 就会显示在名字右边。
  // 竖着的照片效果最好（宽高比约 4:5，会自动居中裁切）。想用别的文件名就改这里；留空 "" 则整个照片位都不显示。
  photo: "photo.jpg",
  // 还没放自己的照片时，先用这张图占位：雾中的层层山峦，摄影 Ivana Cajina，
  // 来自 Unsplash（可免费使用，https://unsplash.com/photos/HDd-NQ_AMNQ），直接从它的服务器加载，没有存到本地。
  // 放进 photo.jpg 之后会自动换成你的照片，这一行不用管；不想要占位图就改成 ""。
  photoPlaceholder: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=600&h=750&q=80",

  role: "PhD student in Computer Science",
  affiliation: "University of Central Florida",

  // 名字下面最显眼的一句话
  statement: "I make {models|foundation models} faster, and put them to work in {agents|agents} and {robotics|robots}.",

  // 名字上方的状态提示（带一个绿色小圆点）：status 是加粗的那半句，statusDetail 是后面的补充说明。
  // 不需要就把 status 留空 ""
  status: "Open to summer 2027 internships",
  statusDetail: "Agents, foundation models and robotics · anywhere in the US",

  email: "wenrui.bao@ucf.edu",
  links: [
    { label: "Google Scholar", href: "https://scholar.google.com/citations?user=uINrqXAAAAAJ&hl=en" },
    { label: "GitHub", href: "https://github.com/BWR-hhh" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/wenrui-bao" }
    // 想放简历的话：把 PDF 放到这个文件夹里命名为 cv.pdf，再把下面这行前面的 // 去掉，并在上一行末尾加个逗号
    // { label: "CV", href: "cv.pdf", file: true }
  ],

  // 自我介绍，访客可以一键复制。想分成几段就写成数组：bio: ["第一段", "第二段"]
  bio: "I'm a PhD student in Computer Science at the **University of Central Florida**, where I work with **Prof. Yuzhang Shang** in the EXceL-Lab. My research covers {agents|agents}, {models|foundation models} and {robotics|robotics}: LLM agents that collaborate and direct robot policies, faster decoding for diffusion LLMs, and vision-language-action and world-action models for robots. Before UCF I received an MSc in Artificial Intelligence from Nanyang Technological University and a BSc in Computer Science, with First Class Honours, from The Chinese University of Hong Kong.",

  // 研究方向。每个方向在地形图上是一座"山"，论文用 themes 字段归到方向里。
  // 一篇论文可以属于两个方向：如果两个方向在图上相邻，它落在两山之间；否则落在写在前面的那个方向上。
  themes: [
    {
      id: "agents",
      name: "Agents",
      desc: "LLM agents that work together and use tools, from agents that update each other's weights to agents that direct a robot policy."
    },
    {
      id: "models",
      name: "Foundation Models",
      desc: "Faster decoding for diffusion LLMs, measuring what a model is permitted to say, and multimodal generation."
    },
    {
      id: "robotics",
      name: "Robotics",
      desc: "Vision-language-action models and world-action models that let robots learn from little data."
    }
  ],

  // 论文，新的写在前面。
  // selected: true 表示代表作（现在标的是三篇已正式发表的）。
  // arxiv、doi 填编号会自动生成对应的链接按钮；links 里没有的项留空 "" 就不显示；bibtex 不写会自动生成。
  // date（"年-月" 或 "年-月-日"，这里用的是 arXiv 首次提交的日期）只用来决定地形图上连线的先后。
  papers: [
    {
      id: "learn2pd",
      title: "Learning to Parallel: Accelerating Diffusion Large Language Models via Learnable Parallel Decoding",
      authors: ["Wenrui Bao", "Zhiben Chen", "Dan Xu", "Yuzhang Shang"],
      venue: "ICLR", year: 2026, date: "2025-09-29", arxiv: "2509.25188",
      themes: ["models"], selected: true,
      tldr: "A lightweight filter learns which tokens are already final, so a diffusion LLM can decode them in parallel: up to 22.58× faster on LLaDA with no drop in performance.",
      links: { pdf: "", code: "", project: "" },
      bibtex: [
        "@inproceedings{bao2026learning,",
        "  title     = {Learning to Parallel: Accelerating Diffusion Large Language Models via Learnable Parallel Decoding},",
        "  author    = {Bao, Wenrui and Chen, Zhiben and Xu, Dan and Shang, Yuzhang},",
        "  booktitle = {International Conference on Learning Representations (ICLR)},",
        "  year      = {2026}",
        "}"
      ].join("\n")
    },
    {
      id: "srewam",
      title: "SReWAM: JEPA-Written TTT-Memory for One-Step World-Action Models",
      authors: ["Hang Yu", "Wenrui Bao", "Kunyang Li", "Anh Dao", "Yuzhang Shang", "Mubarak Shah"],
      venue: "arXiv", year: 2026, date: "2026-11-27", arxiv: "2611.36798",
      note: "Preprint",
      themes: ["robotics"], selected: false,
      tldr: "A memory for one-step world-action models. It writes history into fast weights with test-time training on V-JEPA features instead of storing past observations, lifting one-step success on LIBERO-Plus from 77.1% to 78.9%.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "robo-mopd",
      title: "Generalizing Agentic Robotics via Multi-Teacher On-Policy Distillation",
      authors: ["Xinxin Liu", "Anh Dao", "Wenrui Bao", "Rafid Ahmed", "Bingxin Xu", "Ming Li", "Chen Chen", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-11-23", arxiv: "2611.30997",
      note: "Preprint",
      themes: ["agents", "robotics"], selected: false,
      tldr: "Robo-MOPD distills several single-domain robot planners into one 9B generalist. It reaches 72.9% success on LIBERO-PRO and 44.8% on RoboCasa365, ahead of the other ways of merging specialists on average.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "agenticroborl",
      title: "AgenticRoboRL: Bringing Coding-Agent Post-Training to Agentic Robotics",
      authors: ["Xinxin Liu", "Bingxin Xu", "Wenrui Bao", "Ming Li", "Wentao Bao", "Chen Chen", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-10-20", arxiv: "2610.28589",
      note: "Preprint",
      themes: ["agents", "robotics"], selected: false,
      tldr: "Post-trains the robot planner itself, with supervised fine-tuning followed by multi-turn RL, across different robot harnesses. A 9B planner goes from 18.1% to 71.0% success on LIBERO-PRO without external memory.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "chunkact",
      title: "ChunkAct: Action Chunking for Agentic Robotics",
      authors: ["Bingxin Xu", "Wenrui Bao", "Xinxin Liu", "Jiawei Zhou", "Yuzhang Shang", "Emilio Ferrara"],
      venue: "arXiv", year: 2026, date: "2026-10-13", arxiv: "2610.18874",
      note: "Preprint",
      themes: ["agents", "robotics"], selected: false,
      tldr: "Brings action chunking to agentic robotics: one LLM call launches a chain of primitives that runs on its own and hands back control only on failure. Success on LIBERO-Pro rises 5.0 points with 2.9× fewer LLM calls.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "rv-icl",
      title: "Recursive Video In-Context Learning for Agentic Robot",
      authors: ["Wenrui Bao", "Xinxin Liu", "Bingxin Xu", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-10-05", arxiv: "2610.06843",
      note: "Preprint",
      themes: ["agents", "robotics"], selected: false,
      tldr: "A training-free method that turns one demonstration video into a coarse-to-fine hierarchy, which an LLM agent browses while it directs a frozen VLA policy. Success rises from 92.6% to 96.5% on LIBERO-PRO.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "deltawam",
      title: "DeltaWAM: Change-Centric Visual Foresight via Delta Tokens for an Efficient World-Action Model",
      authors: ["Tianyun Jiang", "Wenrui Bao", "Bingxin Xu", "Yu Tian", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-09-27", arxiv: "2609.33177",
      note: "Preprint",
      themes: ["robotics"], selected: false,
      tldr: "A world-action model that predicts only what changes between frames, one delta token per future frame, instead of whole scenes. It reaches 92.8% average success on LIBERO with 0.725B parameters.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "surgical-wam",
      title: "Surgical WAM: A World-Action Model for Data-Efficient Surgical Robot Learning",
      authors: ["Wenrui Bao", "Tianyun Jiang", "Zhiben Chen", "Ser-Nam Lim", "Peter D. Peng", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-08-11", arxiv: "2608.11204",
      note: "Under review",
      themes: ["robotics"], selected: false,
      tldr: "The first closed-loop world-action model for surgical robot learning. It predicts future endoscopic frames and action chunks together, lifting average success on SurRoL from 63.5% to 77.8%.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "tflow",
      title: "Good Agentic Friends Do Not Just Give Verbal Advice: They Can Update Your Weights",
      authors: ["Wenrui Bao", "Huan Wang", "Jian Wang", "Zhangyang Wang", "Kai Wang", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-05-13", arxiv: "2605.13839",
      note: "Under review",
      themes: ["agents", "models"], selected: false,
      tldr: "TFlow replaces text messages between LLM agents with temporary LoRA weight updates compiled from the sender's hidden states, cutting processed tokens by up to 83% and inference time by up to 4.6×.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "vla-thinker",
      title: "VLA-Thinker: Boosting Vision-Language-Action Models through Thinking-with-Image Reasoning",
      // 作者名按 arXiv 页面的写法
      authors: ["Chaoyang Wang", "Wenrui Bao", "Sicheng Gao", "Bingxin Xu", "Yu Tian", "Yogesh S. Rawat", "Yunhao Ge", "Yuzhang Shang"],
      venue: "arXiv", year: 2026, date: "2026-03-15", arxiv: "2603.14523",
      note: "Under review",
      themes: ["robotics", "models"], selected: false,
      tldr: "The first VLA model that can think with images. It treats visual perception as a reasoning action it can call when needed, which gives it a multimodal embodied chain of thought.",
      links: { pdf: "", code: "", project: "" }
    },
    {
      id: "kcr",
      title: "Permitted Knowledge Boundary: Evaluating the Knowledge-Constrained Responsiveness of Large Language Models",
      authors: ["Wenrui Bao", "Kai Wang", "Siqiang Luo", "Xiang Li"],
      venue: "EMNLP Findings", year: 2025,
      themes: ["models"], selected: true,
      tldr: "A framework and two benchmarks, KCR-SimpleQA and KCR-WebNLG, for measuring whether an LLM stays inside the knowledge it is permitted to use.",
      doi: "10.18653/v1/2025.findings-emnlp.722",
      links: { pdf: "https://aclanthology.org/2025.findings-emnlp.722.pdf", code: "", project: "" },
      bibtex: [
        "@inproceedings{bao2025permitted,",
        "  title     = {Permitted Knowledge Boundary: Evaluating the Knowledge-Constrained Responsiveness of Large Language Models},",
        "  author    = {Bao, Wenrui and Wang, Kai and Luo, Siqiang and Li, Xiang},",
        "  booktitle = {Findings of the Association for Computational Linguistics: EMNLP 2025},",
        "  pages     = {13390--13405},",
        "  year      = {2025},",
        "  doi       = {10.18653/v1/2025.findings-emnlp.722},",
        "  url       = {https://aclanthology.org/2025.findings-emnlp.722/}",
        "}"
      ].join("\n")
    },
    {
      id: "lego",
      title: "Creating LEGO Figurines from Single Images",
      authors: ["Jiahao Ge", "Mingjun Zhou", "Wenrui Bao", "Hao Xu", "Chi-Wing Fu"],
      venue: "ACM TOG", year: 2024,
      note: "SIGGRAPH 2024",
      themes: ["models"], selected: true,
      tldr: "An end-to-end system that turns a single portrait photo into a stylized 3D LEGO figurine with detailed decal textures.",
      doi: "10.1145/3658167",
      links: { pdf: "", code: "", project: "" },
      bibtex: [
        "@article{ge2024creating,",
        "  title   = {Creating LEGO Figurines from Single Images},",
        "  author  = {Ge, Jiahao and Zhou, Mingjun and Bao, Wenrui and Xu, Hao and Fu, Chi-Wing},",
        "  journal = {ACM Transactions on Graphics (TOG)},",
        "  volume  = {43},",
        "  number  = {4},",
        "  articleno = {153},",
        "  year    = {2024},",
        "  doi     = {10.1145/3658167}",
        "}"
      ].join("\n")
    }
  ],

  // 经历
  experience: [
    {
      when: "Jun 2025 – now",
      role: "Graduate Research Assistant",
      org: "EXceL-Lab · University of Central Florida",
      detail: "Advised by Prof. Yuzhang Shang. Agents, foundation models and robotics."
    }
  ],

  // 教育经历；不想显示就改成 education: []
  education: [
    {
      when: "2026 – now",
      role: "PhD in Computer Science",
      org: "University of Central Florida",
      detail: "Advisor: Prof. Yuzhang Shang"
    },
    {
      when: "2024 – 2025",
      role: "MSc in Artificial Intelligence",
      org: "Nanyang Technological University",
      detail: ""
    },
    {
      when: "2020 – 2024",
      role: "BSc in Computer Science",
      org: "The Chinese University of Hong Kong",
      detail: "First Class Honours, minor in Business"
    }
  ],

  // 动态，新的写在前面，date 写成 "年-月"。现在是空的，所以这一节不显示。
  // 例子：{ date: "2026-10", text: "New preprint: Recursive Video In-Context Learning for Agentic Robot." }
  news: [],

  updated: "2026-12"   // 页脚的最后更新时间
};
