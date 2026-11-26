export const profile = {
  nick: 'Locat1on',
  name: 'Jiayu Tian',
  school: 'Hunan University',
  college: 'School of Cyber Science and Technology',
  major: 'Information Security',
  interests: ['Federated Learning', 'Large Language Models', 'AI Agents', 'Embodied AI', 'AI Applications', 'Privacy Preservation'],
  github: 'https://github.com/Locat1on',
  githubName: '@Locat1on',
  email: 'locat1on@hnu.edu.cn',
  location: 'Suzhou, Jiangsu',
};

export const about = {
  paragraph:
    "I'm Jiayu Tian, an undergraduate majoring in Information Security at the School of Cyber Science and Technology, Hunan University. As an undergraduate I have worked on federated learning and its privacy protection, zero-knowledge proofs and blockchain-based verifiable architectures, and deep-learning-based prediction and optimization for fire rescue simulation. I am now deeply interested in large language models, agents, embodied intelligence and AI security, and hope to pursue research in these areas.",
  skills: ['Python', 'PyTorch', 'AI Coding', 'C++', 'LLM Post-training', 'LangChain'],
  interests: ['Federated learning and its privacy protection', 'Large language models', 'AI agents', 'Embodied AI', 'AI applications'],
  awards: ['Hunan University Academic Scholarship', 'Changshu University Talent Ambassador (one of ten citywide)'],
};

export const research = [
  {
    id: '01',
    title: 'zk-BcFed: Verifiable Federated Learning with Zero-Knowledge Proofs and Blockchain',
    role: 'First author',
    period: '2025.06 — 2025.12',
    status: 'Published at AIAHPC (international conference)',
    description:
      "To address federated learning's vulnerability to poisoning attacks, we propose zk-BcFed, a verifiable architecture based on zero-knowledge proofs and blockchain. Multi-constraint circuits built with Circom provide privacy-preserving verification of local updates and on-chain attestation. Under a magnitude poisoning attack, the baseline model's accuracy drops to 3.10% and fails to converge, while our model keeps high accuracy and converges stably; without attacks, accuracy is 92.04% (baseline 91.77%), essentially on par. The extra verification overhead is about 12.70 s per round.",
    keywords: 'Federated learning, zero-knowledge proofs, blockchain, Circom, poisoning defense',
  },
  {
    id: '02',
    title: 'Efficiency Prediction for Tunnel Smoke-Exhaust Fire Trucks',
    role: 'Core member · first author of the submission',
    period: '2025.10 — present',
    status: 'Paper to be submitted to a high-level computer science journal',
    description:
      'Mobile smoke-exhaust strategies in tunnel fire rescue lack quantitative support. We used Pyrosim simulation to generate a multi-condition flow-field dataset and built a neural network model on it to uncover the nonlinear mapping between fan parameters and exhaust efficiency. This enables fast prediction of exhaust performance, markedly shortens decision time, and provides intelligent data support for scientific command at fire scenes.',
    keywords: 'Neural networks, fire simulation, optimization algorithms',
  },
  {
    id: '03',
    title: 'Federated Learning over P2P Networks for Mobile Robot Swarms',
    role: 'Core member',
    period: '2024.05 — 2026.04',
    status: 'Provincial innovation project · Excellent completion',
    description:
      'To enable decentralized collaboration in robot swarms, we designed a P2P federated learning framework with a neighbor-enhanced averaging aggregation strategy and an anomalous-node detection mechanism. A 10–30 node simulation platform built on ROS + Gazebo was used for maze navigation and obstacle-avoidance training. Under node failures it still converges stably, and its bandwidth usage is lower than that of centralized schemes.',
    keywords: 'Federated learning, P2P, ROS, Gazebo, robot swarms',
  },
  {
    id: '04',
    title: 'openPangu on Ascend NPU: Adaptation and Fine-tuning',
    role: 'Engineering practice',
    period: '2026.04 — present',
    status: 'Full pipeline completed',
    description:
      'On Huawei Ascend 910B NPUs, using torch_npu and the MindSpeed-LLM framework, I completed prompt-engineering inference and SFT fine-tuning experiments on openPangu-1B/7B, covering data preprocessing, weight format conversion, multi-card distributed training and inference evaluation.',
    keywords: 'Ascend NPU, torch_npu, MindSpeed-LLM, SFT, distributed training',
  },
];

export const achievements = [
  {
    category: 'Publications',
    items: [
      {
        title: 'Enabling verifiability in federated learning utilizing zero-knowledge proofs and blockchain',
        detail: 'First author · AIAHPC international conference · Published',
      },
    ],
  },
  {
    category: 'Research Projects',
    items: [
      {
        title: 'Hunan Provincial Emergency Management Department project: efficiency prediction for smoke-exhaust fire trucks',
        detail: 'Core member · first author of the submission to a high-level computer science journal',
      },
      {
        title: 'Provincial innovation project: P2P federated learning and mobile robot swarms (S202410532410)',
        detail: 'Core member · Excellent completion',
      },
    ],
  },
  {
    category: 'Academic Honors',
    items: [
      { title: 'Hunan University Academic Scholarship', detail: '' },
      {
        title: 'Changshu University Talent Ambassador',
        detail: 'One of ten citywide · Talent Work Leading Group, CPC Changshu Municipal Committee',
      },
    ],
  },
  {
    category: 'English Proficiency',
    items: [
      { title: 'CET-4 603', detail: '' },
      { title: 'CET-6 591', detail: '' },
    ],
  },
];
