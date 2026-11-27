export type SampleId = 'math-derivation' | 'optimizer-table' | 'custom';

export interface ChatSection {
  type: 'h2' | 'h3' | 'paragraph' | 'display-math' | 'table' | 'bullet-list';
  text?: string;
  latex?: string;
  caption?: string;
  items?: Array<{ lead?: string; text: string }>;
  headers?: string[];
  rows?: string[][];
}

export interface ChatSample {
  id: Exclude<SampleId, 'custom'>;
  title: string;
  chatTitle: string;
  tabLabel: string;
  updatedLabel: string;
  sidebarItems: { id: string; title: string; active?: boolean }[];
  sections: ChatSection[];
}

export const CHAT_SAMPLES: Record<Exclude<SampleId, 'custom'>, ChatSample> = {
  'math-derivation': {
    id: 'math-derivation',
    tabLabel: '数学推导演示（ELBO）',
    chatTitle: '贝叶斯推断与变分下界',
    title: '一、变分推断与证据下界（ELBO）的核心推导',
    updatedLabel: '示例对话 · 支持一键切换原生与优化排版对比',
    sidebarItems: [
      { id: '1', title: '贝叶斯推断与变分下界', active: true },
      { id: '2', title: '矩阵微积分与链式法则' },
      { id: '3', title: '常见优化算法收敛性对比' },
      { id: '4', title: '傅里叶变换与卷积定理' },
      { id: '5', title: '动态规划状态转移总结' },
    ],
    sections: [
      {
        type: 'table',
        headers: ['推导模块', '核心目标', '主要数学工具', '关键结论'],
        rows: [
          [
            '一、后验近似建模',
            '用可解析计算的变分分布逼近难求的真实后验',
            'KL 散度、Jensen 不等式、指数族分布',
            '最大化 ELBO 等价于最小化变分分布到真实后验的 KL 散度',
          ],
          [
            '二、重参数化梯度',
            '把随机采样节点转为确定性变换以支持反向传播',
            'Reparameterization Trick、Monte Carlo 估计',
            '显著降低随机梯度估计器的方差，稳定端到端训练',
          ],
        ],
      },
      {
        type: 'h2',
        text: '一、从对数边际似然出发推导证据下界（ELBO）',
      },
      {
        type: 'paragraph',
        text: '在含隐变量 $z$ 的概率生成模型中，直接最大化观测数据的对数边际似然 $\\log p_\\theta(x)$ 往往因积分不可解析而难以计算，可通过引入变分分布 $q_\\phi(z\\mid x)$ 完成三步经典拆解：',
      },
      {
        type: 'bullet-list',
        items: [
          {
            lead: '联合分布与后验分解：',
            text: '由贝叶斯公式 $p_\\theta(x, z) = p_\\theta(x \\mid z)\\,p(z)$ 与条件概率恒等式 $p_\\theta(x) = p_\\theta(x, z) / p_\\theta(z \\mid x)$ 出发，引入任意满足支撑集覆盖的辅助分布 $q_\\phi(z \\mid x)$ 对隐变量空间取期望，将难处理的边际积分转化为期望形式。',
          },
          {
            lead: 'KL 散度非负性与下界拆分：',
            text: '将对数似然改写为重构项与正则项之差，其中证据下界定义为 $\\mathcal{L}_{\\mathrm{ELBO}}(\\theta,\\phi;x) = \\mathbb{E}_{q_\\phi(z\\mid x)}\\!\\left[\\log p_\\theta(x\\mid z)\\right] - D_{\\mathrm{KL}}\\big(q_\\phi(z\\mid x)\\,\\|\\,p(z)\\big)$，而真实后验差距由非负散度 $D_{\\mathrm{KL}}\\big(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z\\mid x)\\big) \\ge 0$ 精确刻画，因此提升下界总能收紧近似误差。',
          },
          {
            lead: '重参数化技巧与低方差估计：',
            text: '对于高斯变分族，令 $z = \\mu_\\phi(x) + \\sigma_\\phi(x) \\odot \\epsilon$（其中 $\\epsilon \\sim \\mathcal{N}(0, I)$），即可把梯度算子 $\\nabla_\\phi$ 安全移入期望内部，直接利用自动微分更新编码器参数。',
          },
        ],
      },
      {
        type: 'h2',
        text: '二、长链式恒等式与溢出治理压测',
      },
      {
        type: 'paragraph',
        text: '在默认 AI 网页对话中，下方的完整似然分解恒等式常超出正文右边界且无法滚动。可切换左侧「横向滚动 / 等比缩放 / 智能断行」即时检验效果：',
      },
      {
        type: 'display-math',
        caption: '超长推导公式示例（验证滚动、等比缩放与智能断行三种溢出策略）',
        latex:
          '\\log p_\\theta(x) = \\mathbb{E}_{q_\\phi(z\\mid x)}\\!\\left[\\log \\frac{p_\\theta(x,z)}{q_\\phi(z\\mid x)}\\right] + \\int_{\\mathcal{Z}} q_\\phi(z\\mid x)\\log\\frac{q_\\phi(z\\mid x)}{p_\\theta(z\\mid x)}\\,dz = \\mathcal{L}_{\\mathrm{ELBO}}(\\theta,\\phi;x) + D_{\\mathrm{KL}}\\big(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z\\mid x)\\big)',
      },
    ],
  },
  'optimizer-table': {
    id: 'optimizer-table',
    tabLabel: '多列宽表格演示',
    chatTitle: '常见优化算法收敛性对比',
    title: '主流数值优化算法对比：SGD、Adam、AdamW 与 L-BFGS',
    updatedLabel: '宽表格列宽、换行与横向滚动综合压测',
    sidebarItems: [
      { id: '1', title: '贝叶斯推断与变分下界' },
      { id: '2', title: '矩阵微积分与链式法则' },
      { id: '3', title: '常见优化算法收敛性对比', active: true },
      { id: '4', title: '傅里叶变换与卷积定理' },
      { id: '5', title: '动态规划状态转移总结' },
    ],
    sections: [
      {
        type: 'h2',
        text: '1. 优化器核心特性对比矩阵',
      },
      {
        type: 'paragraph',
        text: 'AI 对话生成多列对比表时，首列常被挤压成两字折行，右侧列直接溢出或排版错位。可调节左侧「表格最小列宽」「单元格换行」与「横向滚动」观察变化。',
      },
      {
        type: 'table',
        headers: [
          '优化器',
          '阶数与状态开销',
          '自适应步长机制',
          '权重衰减方式',
          '典型适用场景',
          '调参关注点',
        ],
        rows: [
          [
            'SGD + Momentum',
            '一阶 · 仅维护 1× 动量缓冲',
            '全局统一学习率，依赖余弦或阶梯调度',
            '等价于 L2 正则项直接加入梯度',
            '视觉分类骨干网络与追求极佳泛化边界的任务',
            '对初始学习率与 Warmup 调度较敏感',
          ],
          [
            'Adam',
            '一阶 · 维护一阶矩与二阶矩（2× 状态）',
            '按参数逐维归一化梯度幅值并做偏差修正',
            'L2 惩罚与自适应分母耦合',
            '快速原型验证、稀疏梯度与非平稳目标',
            '权重衰减在自适应缩放下表现不够直观',
          ],
          [
            'AdamW',
            '一阶 · 2× 动量状态，显存开销同 Adam',
            '保留逐维自适应步长与偏差修正',
            '解耦权重衰减（Decoupled Weight Decay）',
            'Transformer 预训练、微调及大多数现代深度学习任务',
            '需联合调节 weight_decay 与 beta2 稳定训练',
          ],
          [
            'L-BFGS',
            '拟牛顿二阶 · 保存最近 m 步曲率向量对',
            '利用逆 Hessian 近似矩阵自动决定搜索方向与步长',
            '直接在目标函数中添加光滑正则项',
            '中小规模确定性凸优化、物理信息方程求解',
            '对小批量随机梯度噪声敏感，通常需全批量或大批量',
          ],
        ],
      },
      {
        type: 'h2',
        text: '2. AdamW 解耦权重衰减更新公式',
      },
      {
        type: 'paragraph',
        text: '记第 $t$ 步梯度为 $g_t = \\nabla_\\theta f_t(\\theta_{t-1})$，经偏差修正的一阶矩 $\\hat{m}_t = m_t / (1-\\beta_1^t)$ 与二阶矩 $\\hat{v}_t = v_t / (1-\\beta_2^t)$ 共同决定自适应更新步长。',
      },
      {
        type: 'display-math',
        caption: 'AdamW 参数更新步（解耦正则项 λθ 与自适应梯度项）',
        latex:
          '\\theta_t = (1 - \\eta_t \\lambda)\\,\\theta_{t-1} - \\eta_t \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\varepsilon}, \\qquad m_t = \\beta_1 m_{t-1} + (1 - \\beta_1)g_t, \\qquad v_t = \\beta_2 v_{t-1} + (1 - \\beta_2)g_t^2',
      },
    ],
  },
};

export const DEFAULT_CUSTOM_MARKDOWN = `## 自定义 Markdown 与 LaTeX 实时试排

可在上方输入框粘贴任意对话片段（支持 $行内公式$、$$独立公式$$ 与 Markdown 表格），即时检验当前 8 大模块的排版效果。

例如测试短公式防断行与复杂公式独立化：由贝叶斯定理 $p(z\\mid x) = p(x\\mid z)p(z)/p(x)$ 出发，最大化证据下界 $\\mathcal{L}_{\\mathrm{ELBO}}(\\theta,\\phi) = \\mathbb{E}_{q_\\phi(z\\mid x)}\\!\\left[\\log p_\\theta(x\\mid z)\\right] - D_{\\mathrm{KL}}\\big(q_\\phi(z\\mid x)\\,\\|\\,p(z)\\big)$ 等价于最小化近似误差。

$$D_{\\mathrm{KL}}(P \\,\\|\\, Q) = \\int_{-\\infty}^{+\\infty} p(x) \\log \\frac{p(x)}{q(x)}\\,dx \\ge 0$$

| 模块 | 参考思路 | 解决的核心痛点 |
| --- | --- | --- |
| 数学公式 | MathJaxify + KaTeX 治理 | 禁止短公式行尾折断、复杂公式独立成块、长公式防截断 |
| 布局主题 | ViewTuner | 宽屏阅读、侧栏折叠、表格防挤压与多套深浅护眼主题 |
| 样式定制 | Stylebot | 单一样式表变量注入 + 高级自定义 CSS 扩展口 |`;
