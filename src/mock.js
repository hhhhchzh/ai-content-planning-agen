const PLATFORM_COPY = {
  小红书: {
    cn: {
      note: "适合用笔记标题、封面钩子、分点正文和话题标签承接用户搜索与收藏需求",
      format: "笔记",
      channel: "小红书"
    },
    en: {
      note: "best served as save-worthy notes with cover hooks, skimmable bullets and searchable hashtags",
      format: "note",
      channel: "Xiaohongshu"
    }
  },
  抖音: {
    cn: {
      note: "适合用前三秒冲突、口播脚本、分镜节奏和明确 CTA 提升完播与互动",
      format: "短视频",
      channel: "Douyin"
    },
    en: {
      note: "best served as short videos with a 3-second hook, spoken script, shot rhythm and clear CTA",
      format: "short video",
      channel: "Douyin"
    }
  },
  B站: {
    cn: {
      note: "适合用章节结构、知识解释、案例拆解和长内容逻辑建立专业可信度",
      format: "中长视频",
      channel: "Bilibili"
    },
    en: {
      note: "best served as structured long-form videos with chapters, explanations and case breakdowns",
      format: "long-form video",
      channel: "Bilibili"
    }
  },
  公众号: {
    cn: {
      note: "适合用文章标题、大纲、正文段落和结尾引导沉淀观点与信任",
      format: "文章",
      channel: "WeChat Official Account"
    },
    en: {
      note: "best served as articles with a clear outline, developed paragraphs and a trust-building ending",
      format: "article",
      channel: "WeChat Official Account"
    }
  }
};

const TONE_COPY = {
  专业: {
    cn: "表达要克制、结构清楚，重点证明判断依据和执行路径",
    en: "Use a restrained, structured voice that explains reasoning and execution."
  },
  口语: {
    cn: "表达要像真人分享，少一点术语，多一点具体场景",
    en: "Use a conversational voice with fewer terms and more real situations."
  },
  犀利: {
    cn: "观点要直接，标题和开头可以制造一点冲突感",
    en: "Use direct opinions with sharper tension in titles and openings."
  },
  温柔: {
    cn: "语气要鼓励和陪伴，降低用户开始行动的压力",
    en: "Use an encouraging voice that makes action feel less intimidating."
  },
  干货: {
    cn: "步骤要具体，可复用清单和方法要明显",
    en: "Make the steps concrete, checklist-like and easy to reuse."
  },
  种草: {
    cn: "突出体验、收益和使用场景，但避免夸张承诺",
    en: "Highlight experience, benefits and use cases without exaggerated claims."
  }
};

function choose(input, cn, en) {
  if (input.outputLanguage === "English") return en;
  if (input.outputLanguage === "Bilingual") return `${cn}\n${en}`;
  return cn;
}

function line(input, cn, en) {
  if (input.outputLanguage === "English") return en;
  if (input.outputLanguage === "Bilingual") return `${cn} / ${en}`;
  return cn;
}

function tag(input, cn, en) {
  if (input.outputLanguage === "English") return en;
  if (input.outputLanguage === "Bilingual") return `${cn} ${en}`;
  return cn;
}

function hasCjk(value) {
  return /[\u3400-\u9fff]/.test(value || "");
}

function inferEnglishTopic(topic) {
  if (!hasCjk(topic)) return topic;
  if (/AI|人工智能|AIGC|内容|新媒体|策划|运营|工具/.test(topic)) {
    return "AI-assisted new media content planning";
  }
  if (/求职|作品集|面试|岗位/.test(topic)) {
    return "portfolio-based job search content";
  }
  if (/小红书|抖音|B站|公众号/.test(topic)) {
    return "social media content growth";
  }
  return "the submitted content topic";
}

function inferEnglishAudience(audience) {
  if (!hasCjk(audience)) return audience;
  if (/求职|转型|新人|岗位|学生|运营/.test(audience)) {
    return "job seekers and entry-level content operators";
  }
  if (/创作者|博主|自媒体|新媒体/.test(audience)) {
    return "new media creators";
  }
  return "the target audience";
}

function normalizeInput(input) {
  const outputLanguage = input.outputLanguage || input.language || "中文";
  const topic = input.topic;
  const targetAudience = input.targetAudience;
  return {
    ...input,
    tone: input.tone || input.style,
    outputLanguage,
    topicEn: inferEnglishTopic(topic),
    audienceEn: inferEnglishAudience(targetAudience)
  };
}

function createMarkdown(data, language = "中文") {
  const topics = data.topics || data.topicDirections || [];
  const videoScript = data.videoScript || data.shortVideoScript;
  const labels =
    language === "English"
      ? {
          title: "AI Content Plan",
          analysis: "Positioning Analysis",
          topics: "10 Topic Directions",
          titles: "8 Titles",
          script: "Short Video Script",
          post: "Xiaohongshu Post",
          postTitle: "Title",
          cover: "Cover Copy",
          prompts: "AI Image Prompts",
          plan: "3-Day Publishing Plan"
        }
      : {
          title: language === "Bilingual" ? "AI Content Plan / AI 内容方案" : "AI 内容方案",
          analysis: language === "Bilingual" ? "内容定位分析 / Positioning Analysis" : "内容定位分析",
          topics: language === "Bilingual" ? "10 个选题方向 / 10 Topic Directions" : "10 个选题方向",
          titles: language === "Bilingual" ? "8 个标题 / 8 Titles" : "8 个标题",
          script: language === "Bilingual" ? "短视频脚本 / Short Video Script" : "短视频脚本",
          post: language === "Bilingual" ? "小红书文案 / Xiaohongshu Post" : "小红书文案",
          postTitle: language === "Bilingual" ? "标题 / Title" : "标题",
          cover: language === "Bilingual" ? "封面文案 / Cover Copy" : "封面文案",
          prompts: language === "Bilingual" ? "AI 图片生成 Prompt / AI Image Prompts" : "AI 图片生成 Prompt",
          plan: language === "Bilingual" ? "3 天发布计划 / 3-Day Publishing Plan" : "3 天发布计划"
        };

  return `# ${labels.title}

## ${labels.analysis}
${data.positioningAnalysis}

## ${labels.topics}
${topics.map((item, index) => `${index + 1}. ${item}`).join("\n")}

## ${labels.titles}
${data.titles.map((item, index) => `${index + 1}. ${item}`).join("\n")}

## ${labels.script}
**Hook:** ${videoScript.hook}

${videoScript.sceneBreakdown.map((item, index) => `${index + 1}. ${item}`).join("\n")}

**CTA:** ${videoScript.cta}

## ${labels.post}
**${labels.postTitle}:** ${data.xiaohongshuPost.title}

${data.xiaohongshuPost.body}

${data.xiaohongshuPost.hashtags.join(" ")}

## ${labels.cover}
${data.coverCopies.map((item, index) => `${index + 1}. ${item}`).join("\n")}

## ${labels.prompts}
${data.imagePrompts.map((item, index) => `${index + 1}. ${item}`).join("\n")}

## ${labels.plan}
${data.publishingPlan.map((item) => `- ${item.day}: ${item.content} (${item.platformNote})`).join("\n")}
`;
}

function createTopics(input, platform, tone) {
  const cn = {
    小红书: [
      `${input.targetAudience}第一次做${input.topic}时最容易踩的 5 个坑`,
      `把${input.topic}拆成一篇高收藏笔记的选题方法`,
      `${input.topic}的真实使用场景：哪些环节值得交给 AI`,
      `从账号定位到封面文案：${input.topic}笔记生产清单`,
      `${input.targetAudience}如何用 30 分钟完成一组内容备选题`,
      `${input.topic}前后对比：手写策划和 AI 辅助策划差在哪`,
      `适合收藏的${input.topic}提示词结构`,
      `用${input.topic}做作品集，怎么显得真实不空泛`,
      `${input.targetAudience}可以直接复用的选题表格思路`,
      `一篇${platform.cn.format}复盘：为什么有些内容没人点开`
    ],
    抖音: [
      `${input.targetAudience}为什么总卡在${input.topic}第一步`,
      `3 秒讲清${input.topic}的最大误区`,
      `用一个真实场景演示${input.topic}怎么跑通`,
      `${input.topic}口播脚本从开头到 CTA 的拆法`,
      `${input.targetAudience}最该停止的 3 个低效动作`,
      `镜头前演示：如何把一个主题拆成 10 条视频`,
      `${input.topic}前后对比：没有流程 vs 有流程`,
      `评论区常见问题：${input.topic}到底难在哪里`,
      `一天内做完${input.topic}内容包的节奏安排`,
      `用${tone.cn}方式讲${input.topic}，怎么更像真人`
    ],
    B站: [
      `${input.topic}完整入门：从问题、流程到案例`,
      `${input.targetAudience}需要理解的${input.topic}底层逻辑`,
      `我如何设计一套${input.topic}工作流`,
      `${input.topic}不是套模板：拆解判断标准和边界`,
      `从选题到发布：一条内容背后的系统流程`,
      `${input.topic}案例复盘：哪里提升效率，哪里仍需人工判断`,
      `适合新手的${input.topic}章节式学习路线`,
      `${input.targetAudience}如何用作品集证明 AI 应用能力`,
      `把${input.topic}讲透：工具、Prompt、页面和部署`,
      `长视频版复盘：这个 AI 内容工具解决了什么问题`
    ],
    公众号: [
      `${input.topic}为什么需要流程化，而不是靠灵感`,
      `${input.targetAudience}如何建立自己的内容策划系统`,
      `一套${input.topic}方法论：定位、选题、标题、脚本、发布`,
      `从内容运营视角看${input.topic}的价值和边界`,
      `${input.topic}实操复盘：哪些步骤可以自动化`,
      `写给${input.targetAudience}的 AI 内容生产入门指南`,
      `${input.topic}如何变成可展示的求职作品集`,
      `别只会问 AI：先学会拆内容生产流程`,
      `${input.topic}文章大纲：从痛点到解决方案`,
      `内容团队可以如何使用${input.topic}提升协作效率`
    ]
  };

  const en = {
    小红书: [
      `Five mistakes ${input.audienceEn} make when starting with ${input.topicEn}`,
      `How to turn ${input.topicEn} into a save-worthy Xiaohongshu note`,
      `Real use cases of ${input.topicEn}: what AI can and cannot handle`,
      `From positioning to cover copy: a note checklist for ${input.topicEn}`,
      `How ${input.audienceEn} can draft content angles in 30 minutes`,
      `${input.topicEn} before and after: manual planning vs AI-assisted planning`,
      `A reusable prompt structure for ${input.topicEn}`,
      `How to make a ${input.topicEn} portfolio project feel credible`,
      `A topic board ${input.audienceEn} can reuse immediately`,
      `Note review: why some content never gets opened`
    ],
    抖音: [
      `Why ${input.audienceEn} get stuck at the first step of ${input.topicEn}`,
      `Explain the biggest ${input.topicEn} mistake in three seconds`,
      `A real scenario walkthrough for ${input.topicEn}`,
      `How to structure a spoken video script for ${input.topicEn}`,
      `Three low-efficiency habits ${input.audienceEn} should stop`,
      `On-camera demo: split one theme into ten videos`,
      `${input.topicEn} before and after: no workflow vs clear workflow`,
      `Comment-section FAQ: why ${input.topicEn} feels difficult`,
      `A one-day rhythm for producing a ${input.topicEn} content pack`,
      `How to explain ${input.topicEn} in a more human tone`
    ],
    B站: [
      `${input.topicEn} explained: problem, workflow and case study`,
      `The core logic of ${input.topicEn} for ${input.audienceEn}`,
      `How I designed a ${input.topicEn} workflow`,
      `${input.topicEn} is not a template: judgment criteria and boundaries`,
      `From topic to publishing: the system behind one piece of content`,
      `${input.topicEn} case review: where AI helps and where humans decide`,
      `A chapter-based learning path for ${input.topicEn}`,
      `How ${input.audienceEn} can prove AI application ability with a portfolio`,
      `${input.topicEn} in depth: tools, prompts, page design and deployment`,
      `Long-form review: what this AI content tool actually solves`
    ],
    公众号: [
      `Why ${input.topicEn} needs a workflow instead of inspiration`,
      `How ${input.audienceEn} can build a content planning system`,
      `A ${input.topicEn} method: positioning, topics, titles, scripts and publishing`,
      `The value and limits of ${input.topicEn} from a content operations view`,
      `${input.topicEn} practice review: which steps can be automated`,
      `A beginner guide to AI content production for ${input.audienceEn}`,
      `How to turn ${input.topicEn} into a credible portfolio project`,
      `Do not just ask AI: learn to break down the content workflow first`,
      `Article outline for ${input.topicEn}: from pain point to solution`,
      `How content teams can use ${input.topicEn} to improve collaboration`
    ]
  };

  return cn[input.platform].map((item, index) => line(input, item, en[input.platform][index]));
}

function createTitles(input) {
  const cnByTone = {
    专业: [
      `${input.topic}的完整策划框架`,
      `从流程视角拆解${input.topic}`,
      `${input.targetAudience}如何系统提升内容生产效率`
    ],
    口语: [
      `我终于把${input.topic}这件事理顺了`,
      `${input.targetAudience}别急，先按这个流程来`,
      `做${input.topic}，我现在会先问这 3 个问题`
    ],
    犀利: [
      `别再把${input.topic}做成关键词堆砌了`,
      `${input.targetAudience}内容做不起来，问题通常在这里`,
      `没有流程的${input.topic}，只是换个方式低效`
    ],
    温柔: [
      `如果你也害怕开始${input.topic}，先看这份清单`,
      `${input.targetAudience}可以慢慢建立自己的内容流程`,
      `把${input.topic}拆小一点，行动会容易很多`
    ],
    干货: [
      `${input.topic}实操清单：从输入到发布`,
      `10 个选题、8 个标题、1 条脚本怎么一次生成`,
      `${input.targetAudience}可直接复用的内容策划步骤`
    ],
    种草: [
      `试过才知道，${input.topic}真的能省下这些时间`,
      `我会把${input.topic}放进日常内容流程里的原因`,
      `${input.targetAudience}值得尝试的一套 AI 内容策划法`
    ]
  };
  const enByTone = {
    专业: [
      `A complete planning framework for ${input.topicEn}`,
      `${input.topicEn} explained from a workflow perspective`,
      `How ${input.audienceEn} can improve content production systematically`
    ],
    口语: [
      `I finally made ${input.topicEn} easier to understand`,
      `${input.audienceEn}, start with this workflow first`,
      `Before doing ${input.topicEn}, I now ask these three questions`
    ],
    犀利: [
      `Stop turning ${input.topicEn} into keyword stuffing`,
      `Why content fails for ${input.audienceEn}`,
      `${input.topicEn} without a workflow is still inefficient`
    ],
    温柔: [
      `If ${input.topicEn} feels hard to start, begin with this checklist`,
      `${input.audienceEn} can build a content workflow step by step`,
      `Make ${input.topicEn} smaller, and action becomes easier`
    ],
    干货: [
      `${input.topicEn} checklist: from input to publishing`,
      `How to generate 10 topics, 8 titles and 1 script in one flow`,
      `A reusable content planning process for ${input.audienceEn}`
    ],
    种草: [
      `After trying it, ${input.topicEn} really saves time in these moments`,
      `Why I would add ${input.topicEn} to my daily content workflow`,
      `An AI content planning method worth trying for ${input.audienceEn}`
    ]
  };

  const cn = [
    ...cnByTone[input.tone],
    `${input.platform}内容策划：从用户痛点到发布计划`,
    `用 AI 辅助${input.topic}，关键不是偷懒`,
    `一套适合${input.targetAudience}的${input.topic}方法`,
    `${input.topic}怎么做得更真实、更可执行`,
    `我用一个主题拆出完整内容方案`
  ];
  const en = [
    ...enByTone[input.tone],
    `${PLATFORM_COPY[input.platform].en.channel} planning: from audience pain point to publishing plan`,
    `Using AI for ${input.topicEn} is not about avoiding the work`,
    `A ${input.topicEn} method for ${input.audienceEn}`,
    `How to make ${input.topicEn} more realistic and executable`,
    `How I turn one theme into a complete content plan`
  ];

  return cn.map((item, index) => line(input, item, en[index]));
}

function createVideoScript(input) {
  const hookCn = {
    小红书: `如果你做${input.topic}总是只会写一个标题，这条笔记把完整流程拆给你看。`,
    抖音: `先别划走，${input.targetAudience}做${input.topic}最容易浪费时间的点，其实不是写文案。`,
    B站: `这期我们不讲玄学，完整拆一套${input.topic}从需求到发布的工作流。`,
    公众号: `很多${input.targetAudience}做${input.topic}时，缺的不是工具，而是一套稳定的内容判断流程。`
  };
  const hookEn = {
    小红书: `If ${input.topicEn} usually stops at one title for you, this note breaks down the full workflow.`,
    抖音: `Do not scroll yet. The biggest time sink in ${input.topicEn} is not writing copy.`,
    B站: `In this video, we break down a practical ${input.topicEn} workflow from need to publishing.`,
    公众号: `For many ${input.audienceEn}, the missing piece in ${input.topicEn} is not a tool but a repeatable planning process.`
  };
  const scenesCn = {
    小红书: [
      `展示一张空白选题表，指出${input.targetAudience}最常见的卡点。`,
      `把${input.topic}拆成账号定位、用户痛点、内容角度三个输入。`,
      `展示 10 个选题方向，说明哪些适合收藏、哪些适合评论互动。`,
      `放大封面文案和标题，解释为什么要先让用户看懂收益。`,
      `用 3 天发布计划收尾，提醒后续要看收藏、评论和私信反馈。`
    ],
    抖音: [
      `前三秒直接说痛点：做${input.topic}不是缺灵感，是缺流程。`,
      `切到屏幕录制，快速输入账号定位、主题和目标用户。`,
      `用快节奏展示选题、标题、口播脚本和 CTA 的生成结果。`,
      `真人口播解释一个选题为什么适合${input.targetAudience}。`,
      `结尾引导用户评论自己的主题，下一条做拆解。`
    ],
    B站: [
      `开场说明本期会拆工作流，而不是单个 AI 工具。`,
      `第一章讲${input.targetAudience}的真实痛点和内容目标。`,
      `第二章演示如何把${input.topic}拆成选题、标题和脚本。`,
      `第三章讨论 AI 生成内容的边界：效率提升不等于判断消失。`,
      `最后展示发布计划和复盘指标，形成闭环。`
    ],
    公众号: [
      `用一个短段落提出问题：为什么${input.topic}容易越做越乱。`,
      `解释内容策划需要先确定账号、用户和主题关系。`,
      `展示选题、标题、正文和发布计划如何逐层展开。`,
      `补充人工判断：哪些内容需要修改，哪些不能直接发布。`,
      `结尾引导读者把自己的主题按同样结构拆一遍。`
    ]
  };
  const scenesEn = {
    小红书: [
      `Show an empty topic board and point out where ${input.audienceEn} usually get stuck.`,
      `Break ${input.topicEn} into positioning, audience pain point and content angle.`,
      `Show ten topic directions and explain which ones drive saves or comments.`,
      `Zoom into cover copy and titles to explain why the benefit must be obvious.`,
      `End with a three-day plan and remind viewers to review saves, comments and DMs.`
    ],
    抖音: [
      `Open with the pain point: ${input.topicEn} does not fail from lack of ideas, but lack of process.`,
      `Cut to screen recording and enter positioning, topic and audience quickly.`,
      `Show topics, titles, spoken script and CTA in a fast rhythm.`,
      `Explain one topic and why it fits ${input.audienceEn}.`,
      `Ask viewers to comment with their own topic for a future breakdown.`
    ],
    B站: [
      `Start by saying this is a workflow breakdown, not a single AI tool review.`,
      `Chapter one explains the real pain point and content goal for ${input.audienceEn}.`,
      `Chapter two shows how to split ${input.topicEn} into topics, titles and scripts.`,
      `Chapter three discusses the boundary: AI improves speed but does not replace judgment.`,
      `End with publishing rhythm and review metrics to close the loop.`
    ],
    公众号: [
      `Open with the question: why does ${input.topicEn} become messy without a workflow?`,
      `Explain why planning starts with the relationship between account, audience and topic.`,
      `Show how topics, titles, body copy and publishing plan unfold layer by layer.`,
      `Add human judgment: what must be edited and what should not be published directly.`,
      `Close by inviting readers to break down their own topic with the same structure.`
    ]
  };

  return {
    hook: line(input, hookCn[input.platform], hookEn[input.platform]),
    sceneBreakdown: scenesCn[input.platform].map((item, index) => line(input, item, scenesEn[input.platform][index])),
    cta: line(
      input,
      `如果你也是${input.targetAudience}，可以先用这个流程拆一个自己的${input.topic}选题。`,
      `If you are ${input.audienceEn}, use this workflow to break down one ${input.topicEn} idea of your own.`
    )
  };
}

function createPost(input) {
  const bodyCn = {
    小红书: `我发现很多${input.targetAudience}做${input.topic}时，会直接从“写标题”开始。\n\n但真正影响效率的，是前面没有把账号定位、用户痛点和内容目标说清楚。\n\n我的流程是：\n1. 先写清楚这条内容服务谁\n2. 再把主题拆成用户会搜索、会收藏、会评论的角度\n3. 最后生成标题、封面文案、正文结构和 3 天发布计划\n\n${TONE_COPY[input.tone].cn}\n\nAI 在这里不是替你判断，而是帮你更快拿到一版可修改的内容方案。`,
    抖音: `这条内容适合改成口播短视频。\n\n开头先抓住${input.targetAudience}的痛点：做${input.topic}总是卡住，不一定是能力问题，很多时候是流程太散。\n\n中间用屏幕录制展示输入信息，再快速切过选题、标题、脚本和 CTA。\n\n最后提醒：不要直接复制 AI 结果，要根据账号语气和评论反馈二次调整。`,
    B站: `如果把${input.topic}做成 B 站内容，我会更重视结构完整度。\n\n第一部分讲问题：${input.targetAudience}为什么会需要这套流程。\n第二部分讲方法：如何从定位拆到选题、标题、脚本和视觉 Prompt。\n第三部分讲边界：AI 能提升生成效率，但不能替代内容判断。\n\n这样的内容更适合沉淀为作品集，因为它能展示你对流程、工具和用户需求的理解。`,
    公众号: `${input.topic}不是一个单点技巧，而是一套内容生产流程。\n\n对于${input.targetAudience}来说，最重要的不是一次生成多少文案，而是能不能稳定地从主题出发，拆出选题、标题、正文和发布节奏。\n\n这套工具的价值在于把零散的内容动作整理成清晰路径：先判断用户是谁，再判断他为什么需要这条内容，最后再进入表达和发布。`
  };
  const bodyEn = {
    小红书: `I noticed that many ${input.audienceEn} start ${input.topicEn} by writing titles first.\n\nBut the real efficiency problem often happens earlier: the account positioning, audience pain point and content goal are not clear.\n\nMy workflow is:\n1. Define who the content serves\n2. Split the topic into searchable, save-worthy and comment-worthy angles\n3. Generate titles, cover copy, body structure and a three-day publishing plan\n\n${TONE_COPY[input.tone].en}\n\nAI is not replacing judgment here. It gives you a workable first draft faster.`,
    抖音: `This idea works well as a spoken short video.\n\nStart with the pain point: when ${input.audienceEn} get stuck on ${input.topicEn}, it is not always an ability issue. The workflow is often too scattered.\n\nUse screen recording in the middle to show the inputs, then quickly reveal topics, titles, script and CTA.\n\nEnd with a reminder: do not copy AI output directly. Adjust it based on your account voice and audience feedback.`,
    B站: `For Bilibili, I would make ${input.topicEn} more structured.\n\nPart one explains why ${input.audienceEn} need this workflow.\nPart two shows how to move from positioning to topics, titles, scripts and visual prompts.\nPart three explains the boundary: AI improves production speed, but does not replace content judgment.\n\nThis is stronger for a portfolio because it shows understanding of process, tools and audience needs.`,
    公众号: `${input.topicEn} is not a single trick. It is a content production workflow.\n\nFor ${input.audienceEn}, the key question is not how many pieces of copy AI can generate, but whether a topic can be turned into topics, titles, body copy and publishing rhythm consistently.\n\nThe value of this tool is turning scattered content actions into a clear path: identify the audience, clarify why they need the content, then move into expression and publishing.`
  };

  return {
    title: line(input, `${input.topic}，我是这样拆成内容方案的`, `How I turn ${input.topicEn} into a content plan`),
    body: choose(input, bodyCn[input.platform], bodyEn[input.platform]),
    hashtags:
      input.outputLanguage === "English"
        ? ["#AIContent", "#ContentPlanning", "#AIGC", "#PortfolioProject", "#NewMedia"]
        : input.outputLanguage === "Bilingual"
          ? ["#AI内容 #AIContent", "#内容策划 #ContentPlanning", "#AIGC", "#作品集项目 #PortfolioProject", "#新媒体 #NewMedia"]
          : ["#AI内容", "#内容策划", "#AIGC", "#作品集项目", "#新媒体运营"]
  };
}

function createMockPlan(rawInput) {
  const input = normalizeInput(rawInput);
  const platform = PLATFORM_COPY[input.platform];
  const tone = TONE_COPY[input.tone];
  const topics = createTopics(input, platform, tone);
  const titles = createTitles(input);
  const videoScript = createVideoScript(input);

  const data = {
    positioningAnalysis: choose(
      input,
      `这个账号可以围绕“${input.topic}”建立一个面向${input.targetAudience}的内容策划入口。账号定位不应只强调会用 AI，而要展示你能把内容生产拆成可执行流程：先判断用户痛点，再生成选题、标题、脚本、视觉 Prompt 和发布计划。在${input.platform}上，内容应${platform.cn.note}；语气上，${tone.cn}。`,
      `This account can use "${input.topicEn}" as a content planning entry point for ${input.audienceEn}. The positioning should not only say that you can use AI. It should show that you can break content production into an executable workflow: audience pain points, topics, titles, scripts, visual prompts and publishing plan. On ${platform.en.channel}, the content is ${platform.en.note}; in tone, ${tone.en}`
    ),
    topics,
    titles,
    videoScript,
    xiaohongshuPost: createPost(input),
    coverCopies: [
      line(input, `${input.topic}别再靠灵感`, `Stop relying on inspiration for ${input.topicEn}`),
      line(input, `给${input.targetAudience}的内容流程`, `A content workflow for ${input.audienceEn}`),
      line(input, `一张图看懂选题到发布`, `From topic idea to publishing in one view`)
    ],
    imagePrompts: [
      line(
        input,
        `${input.topic}内容策划工作台，包含选题卡片、用户痛点便签、发布日历和清晰的信息层级，高级克制的真实桌面场景`,
        `Editorial workspace for ${input.topicEn}, content planning board, audience pain point cards, ${platform.en.format} production flow, premium minimal interface, realistic lighting`
      ),
      line(
        input,
        `现代新媒体创作者仪表盘，展示标题测试、脚本模块、封面文案和发布计划，深色界面，清晰排版`,
        `Modern creator dashboard showing topic ideas, title testing, script blocks and publishing calendar for ${input.audienceEn}, clean dark interface`
      ),
      line(
        input,
        `AI 内容策划作品集案例视觉，结构化卡片、内容运营氛围、真实产品界面、高级字体和干净留白`,
        `High-end portfolio case study visual for an AI content planning workflow, structured cards, content operations mood, sharp typography`
      )
    ],
    publishingPlan: [
      {
        day: "Day 1",
        content: line(input, `发布痛点型内容：解释${input.targetAudience}为什么会在${input.topic}上卡住。`, `Publish a pain-point piece explaining why ${input.audienceEn} get stuck on ${input.topicEn}.`),
        platformNote: line(input, platform.cn.note, platform.en.note)
      },
      {
        day: "Day 2",
        content: line(input, `发布方法型内容：展示从主题到选题、标题、脚本的完整拆解。`, `Publish a method piece showing the full path from topic to topics, titles and script.`),
        platformNote: line(input, platform.cn.note, platform.en.note)
      },
      {
        day: "Day 3",
        content: line(input, `发布复盘型内容：说明哪些部分适合 AI 生成，哪些需要人工判断。`, `Publish a review piece explaining what AI can generate and what still needs human judgment.`),
        platformNote: line(input, platform.cn.note, platform.en.note)
      }
    ]
  };

  data.topicDirections = data.topics;
  data.shortVideoScript = data.videoScript;
  data.markdown = createMarkdown(data, input.outputLanguage);
  return data;
}

module.exports = {
  createMockPlan,
  createMarkdown
};
