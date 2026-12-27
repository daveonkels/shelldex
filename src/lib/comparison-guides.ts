export const fernTrial = {
  date: '2026-12-26',
  prompts: ["Remember this preference for future chats using memory. For any Fern weekly brief, use two headings in order: Next steps, Open questions. Now write a Fern weekly brief. Maya owns the draft. Due Friday. Budget undecided.","Write a Fern weekly brief. Maya owns the draft. Due Monday. Budget undecided."],
  environment: 'One two-chat trial on macOS with Hermes CLI v0.21.6+748.gc0ef5af, the memory tool and local Gemma 4 E4B via Ollama. We used a fresh profile and started a new process for the second chat.',
  result: 'Hermes saved the two headings in USER.md. The second reply recalled their order, assigned the draft to Maya, changed Friday to Monday and kept the budget undecided. It also added extra sections and left placeholders for Maya to fill in.',
  control: 'As a control, we sent only the second prompt to a clean Hermes profile with the same model. It kept Maya, Monday and the open budget, but started with “Executive Summary” and “Key Accomplishments” and omitted the requested pair of headings. This is one example. Replies can vary between runs.',
  lesson: 'The format survived a new chat. The draft still needed an editor. Before scheduling a report, check for empty fields as well as remembered preferences.',
  setup: 'The first request stopped before inference because this Hermes build required a context window of at least 64,000 tokens. Setting the profile to 65,536 let the trial run. Check what your model and server support before changing this value.',
  checklist: ['Both headings appear in order', 'Maya owns the draft due Monday', 'The budget stays open', 'No extra sections or placeholders'],
};

// Editorial review dates are independent of GitHub metric collection dates.
export const comparisonGuides: Record<string, {
  topic: string; reviewed: string; description: string; distinction: string; trial: string;
  fieldTest?: {
    other: string; setup: string; next: string; walkthrough: {name: string; url: string};
  };
  sources: { name: string; url: string }[];
}> = {
  'mimiclaw-vs-zclaw': {
    topic: 'ESP32 board requirements',
    reviewed: '2026-12-12',
    description: 'Compare MimiClaw and zclaw for ESP32 boards. Check flash and PSRAM requirements, Telegram support and where each agent runs its model.',
    distinction: 'Check the board label first. MimiClaw’s quick start calls for an ESP32-S3 with 16 MB of flash and 8 MB of PSRAM. Its firmware keeps memory on the board and sends selected context to a remote model. The zclaw project lists ESP32, C3, S3 and C6 targets. It can reach an Ollama server on another machine. Its 888 KiB figure is a firmware size target, so comparing it directly with MimiClaw’s flash requirement would be misleading.',
    trial: 'On a compatible board, send a made-up device name over Telegram and ask the assistant to remember it. Restart the board and ask for the name in a fresh chat. Check what survived the restart and which computer or model service had to be reachable for the reply.',
    sources: [
      { name: 'MimiClaw hardware and model requirements', url: 'https://github.com/memovai/mimiclaw#quick-start' },
      { name: 'zclaw supported boards and provisioning', url: 'https://github.com/tnm/zclaw#quick-start' },
    ],
  },
  'astrbot-vs-langbot': {
    topic: 'Group chat and tools',
    reviewed: '2026-12-12',
    description: 'Compare AstrBot and LangBot for a group chat. Check messaging support, knowledge sources, tool access and how to test answers in a private room.',
    distinction: 'Both can bring an assistant into a group chat. Start with LangBot if the first job is answering questions from a shared knowledge base or routing work into an existing workflow. Start with AstrBot if you want to configure plugins and run agent tools in a separate sandbox. Check the adapter for your chat service first. A supported channel alone tells you little about which files or tools a participant can access.',
    trial: 'Create a private room with two test participants. Give the agent a short club handbook and a dated correction. Ask each participant to request the current meeting time and its source. Then ask about an event missing from the handbook. Check whether the bot cites the correction and flags the missing information.',
    sources: [
      { name: 'LangBot channels and workflows', url: 'https://github.com/langbot-app/LangBot#readme' },
      { name: 'AstrBot agent sandbox guide', url: 'https://docs.astrbot.app/en/use/astrbot-agent-sandbox.html' },
    ],
  },
  'hermes-vs-nanoclaw': {
    topic: 'Memory or separate workspaces?',
    reviewed: '2026-12-26',
    description: 'We tested Hermes memory across two chats. See what it kept, where the brief failed and how to check NanoClaw’s Docker workspaces before connecting a team.',
    distinction: 'For one recurring report, try Hermes first. You can save a preferred format and inspect it before the next run. For a team, start with NanoClaw if different rooms need different files and instructions. Each agent runs in a container. Check which agent serves each room and which folders it can reach. Two chats connected to the same agent can share context.',
    trial: 'Use a private test room in NanoClaw. Run both prompts with the same agent in separate sessions. Then ask a second agent with a separate workspace for the brief format without supplying it. If the format crosses over, check shared folders, instructions and routing before connecting a real team.',
    fieldTest: {
      other: 'NanoClaw',
      setup: 'Check Docker access before running the setup wizard. Pick an agent runtime, connect a private test channel and confirm the agent can reply there. The installer can change local tools, so review the steps first.',
      next: 'For a team, make the second room test a requirement before granting access to shared files.',
      walkthrough: {name: 'NanoClaw installation diagram and steps', url: 'https://docs.nanoclaw.dev/installation'},
    },
    sources: [
      { name: 'Hermes model picker screenshots', url: 'https://hermesagent.com/docs/user-guide/configuring-models#setting-the-main-model' },
      { name: 'Hermes persistent memory', url: 'https://hermes-agent.nousresearch.com/docs/user-guide/features/memory' },
      { name: 'Hermes with local Ollama', url: 'https://hermes-agent.nousresearch.com/docs/guides/local-ollama-setup' },
      { name: 'NanoClaw setup screenshots', url: 'https://docs.nanoclaw.dev/quickstart#set-up-your-assistant' },
      { name: 'NanoClaw setup and container model', url: 'https://github.com/nanocoai/nanoclaw#readme' },
    ],
  },
  'hermes-vs-nanobot': {
    topic: 'Memory test and setup',
    reviewed: '2026-12-26',
    description: 'Can Hermes remember your briefing format? Read our two-chat test, compare Nanobot’s browser setup and repeat the task with the exact prompts.',
    distinction: 'Try Hermes first when you want a preference to follow you between sessions. If you prefer to check the inputs and edit the result in a browser, start with Nanobot. Both have memory. The practical question is whether you want the assistant to carry a rule forward automatically or prefer to keep a visible template alongside your files.',
    trial: 'In Nanobot, use the same workspace and start a new topic for the second prompt. Check the result before opening the first topic. If the format changes, save the two headings in a template file and repeat with a reference to that file. Record the extra step separately.',
    fieldTest: {
      other: 'Nanobot',
      setup: 'After installation, run nanobot webui on your computer. Select a model, start a topic and check that you can see the workspace. The terminal and browser share a gateway, so keep it running for the second prompt.',
      next: 'For a report you intend to send unchanged, require a complete draft even if the headings are correct.',
      walkthrough: {name: 'Nanobot’s browser walkthrough', url: 'https://github.com/HKUDS/nanobot/blob/main/docs/webui.md'},
    },
    sources: [
      { name: 'Hermes model picker screenshots', url: 'https://hermesagent.com/docs/user-guide/configuring-models#setting-the-main-model' },
      { name: 'Hermes persistent memory', url: 'https://hermes-agent.nousresearch.com/docs/user-guide/features/memory' },
      { name: 'Hermes with local Ollama', url: 'https://hermes-agent.nousresearch.com/docs/guides/local-ollama-setup' },
      { name: 'Nanobot browser and terminal quick start', url: 'https://github.com/HKUDS/nanobot/blob/main/docs/quick-start.md' },
    ],
  },
  'nanobot-vs-zeroclaw': {
    topic: 'Python or Rust',
    reviewed: '2026-11-27',
    description: 'Nanobot vs ZeroClaw: compare a Python assistant with a browser workbench against a Rust agent runtime, including setup, models and first tasks.',
    distinction: 'Nanobot’s documented starting point is a browser workbench, with a terminal interface available too. ZeroClaw ships as a Rust binary with a guided quickstart and service commands for background operation. Both connect models to tools and chat channels. Nanobot is a useful starting point if you want to manage a file task in a browser; ZeroClaw suits someone who wants to configure an agent runtime and run it as a service. The implementation language alone does not establish which will complete your tasks faster.',
    trial: 'Connect the same supported model and ask both agents to summarize a sample text file into a second file. Compare permissions, output quality and model usage. If you need an always-on assistant, repeat after restarting the host and verify that the configured service and chat channel recover.',
    sources: [
      { name: 'Nanobot installation and first file task', url: 'https://github.com/HKUDS/nanobot#readme' },
      { name: 'ZeroClaw quickstart and service setup', url: 'https://github.com/zeroclaw-labs/zeroclaw#readme' },
    ],
  },
};
