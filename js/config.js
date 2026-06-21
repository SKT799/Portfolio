/* =============================================================================
   SATYAM TRIPATHI - PORTFOLIO CONFIG
   -----------------------------------------------------------------------------
   This is the ONLY file you need to edit to update content / links.
   Search for "TODO" to find the placeholders you said you'd fill in later
   (the About Me video and the 7 project "Watch Demo" links).
   ============================================================================= */

const CONFIG = {
  /* ---------- Identity ---------- */
  name: "Satyam Tripathi",
  roles: [
    "AI / ML Research Engineer",
    "LLM Fine-Tuning  ·  RAG  ·  Explainability",
    "IBM Research - GRM(NLP)",
    "EMNLP 2026 Author",
  ],
  tagline:
    "I consider myself a curious learner. I work by heart for the love of AI and enjoy learning from people. Coming from a lower-middle-class background and Hindi-medium elementary schooling, nothing has stopped me from achieving great things—from clearing IIT JEE Advanced to working with IBM Research. I am looking for an amazing team to work with.",

  /* ---------- Contact / Social ---------- */
  email: "satyamkumartripathiofficial@gmail.com",
  emailAlt: "satyamkumar100me100@gmail.com",
  phone: "+91 8948891879",
  whatsapp: "https://wa.me/918948891879",
  location: "Bengaluru, India",
  dob: "10 Dec 2003",
  languages: ["Hindi", "English", "Bhojpuri"],
  socials: {
    github: "https://github.com/SKT799",
    linkedin: "https://www.linkedin.com/in/satyam-tripathi-6306a0225/",
    huggingface: "https://huggingface.co/satyam2025",
    kaggle: "https://www.kaggle.com/satyamkumartripathi",
    whatsapp: "https://wa.me/918948891879",
  },

  /* ---------- Resume / CV ---------- */
  // PDF lives in /assests. Change the filename here if you upload a newer CV.
  resume: "assests/CVAI (4).pdf",

  /* ---------- LANDING "About Me" VIDEO ----------
     type: "youtube"  -> set video to the YouTube share/watch/embed URL or ID
     type: "vimeo"    -> set video to the Vimeo URL or ID
     type: "file"     -> set video to a local mp4 path, e.g. "assests/about_me.mp4"
     Autoplay only works MUTED in browsers (handled for you).             */
  aboutMe: {
    type: "youtube",
    video: "", // TODO: paste your "About Me" video link or ID here
    poster: "", // optional: a thumbnail image path while the video loads
    caption: "TRANSMISSION // ABOUT ME",
  },

  /* ---------- AMBIENT MUSIC (infinite loop) ----------
     Plays as soon as the browser allows. Modern browsers block audio until the
     visitor's FIRST tap/click/keypress, so it starts then (and truly autostarts
     for returning visitors). A floating speaker button can mute/unmute it, and
     the choice is remembered.
       src:        leave "" to use the built-in generative Interstellar-style
                   organ score (cinematic pipe organ + swelling chords +
                   arpeggio, no file needed). Or drop an mp3 in /assests and
                   set e.g. "assests/ambient.mp3".
       volume:     0..1, used for an mp3 file.
       autostart:  true = try to play on load; false = start muted.            */
  music: {
    src: "",
    volume: 0.25,
    autostart: true,
    clicks: true,     // satisfying click + soft hover sound effects (set false to disable)
  },

  /* ---------- Experience ---------- */
  experience: [
    {
      org: "IBM",
      role: "IBM Research — GRM (NLP)",
      date: "Nov 2025 – May 2026",
      loc: "Remote",
      points: [
        "Working on dense embedding models and explainable information retrieval — building Dense Passage Retrieval and RAG pipelines with fine-tuning for interpretable, real-time IR.",
        "Co-authored a paper submitted to EMNLP 2026 via ARR (Submission #16835).",
      ],
      note: 'Mentor: <a href="https://scholar.google.com/citations?user=my1UT-wAAAAJ&hl=en" target="_blank" rel="noopener">Jaydeep</a> — Senior Scientist & Manager, IBM',
    },
    {
      org: "Airblack",
      role: "Intern",
      date: "Oct 2023 – Jan 2024",
      loc: "Gurugram, India · On-site",
      points: [
        // TODO: refine with your actual Airblack responsibilities / impact
        "Hands-on internship at a fast-paced consumer-tech startup, contributing across the team.",
      ],
      note: "",
    },
    {
      org: "PW (PhysicsWallah)",
      role: "Physics Educator — Freelance",
      date: "Sep 2022 – Mar 2023",
      loc: "Remote",
      points: [
        "Taught advanced JEE-level physics to aspirants preparing for India's toughest engineering entrance.",
      ],
      note: "",
    },
  ],

  /* ---------- Publications ---------- */
  publications: [
    {
      venue: "EMNLP 2026  ·  Under Review",
      title:
        "iDPR: A Surprisingly Simple Step Towards Interpretable and Interactive Dense Passage Retrieval",
      date: "May 2026",
      desc:
        "Introduced a new architecture, E5-WL: a lightweight layer enabling real-time query correction and interactive word-importance adjustment for dense retrievers on-the-fly without retraining.",
      link: "", // optional: paper / ARR link
    },
    {
      venue: "ICCNT (IEEE)  ·  Published",
      title:
        "Foggy Weather Architecture: An Efficient IoT Data Management Method",
      date: "June 2024",
      desc:
        "Proposed a three-tier IoT fog framework using a tangential XOR-delta filter that achieved a 21% reduction in waiting time and computation cost vs. baseline methods.",
      link: "https://ieeexplore.ieee.org/document/10725243",
    },
  ],

  /* ---------- PROJECTS ----------
     Each project gets a galaxy/planet "color" and a "Watch Demo" link.
     TODO: replace every demo: "" with your video link when you have it.   */
  projects: [
    {
      title: "XRAG: Explainable RAG(An agentic question-answer engine with live search and retrieve feature) with Llama 8B",
      blurb:
        "Bringing Explainability in RAG — an end-to-end explainable RAG pipeline: a LoRA fine-tuned Llama-3-8B generator, agentic LangGraph retrieval and NLI-based attribution that shows which source backs every claim.",
      tags: ["RAG", "LangGraph", "NLI", "LoRA", "Llama-3"],
      color: "orange",
      code: "https://github.com/SKT799/XRAG-Explainable-RAG-Llama8B",
      demo: "https://youtu.be/qa_a4fhMfS0",
      noModal: true,
      glyph: "planet-ring",
    },
    {
      title: "LLM finetuning using LoRA",
      blurb:
        "Fine-tuned Llama-3.1-8B with LoRA, SFT and DPO, paired with an NLI-based attribution system to maximize generation faithfulness and correct source citation.",
      tags: ["LoRA", "SFT", "DPO", "PEFT/TRL"],
      color: "purple",
      code: "https://github.com/SKT799/LoRA-FineTuning-Llama-3.1-8B",
      demo: "https://youtu.be/SgtSzySUqgc",
      glyph: "comet",
    },
    {
      title: "Using Knowledge Distillation For Finetuning Transformer Based Embedding Model",
      blurb:
        "Distilled a cross-encoder teacher into an E5 bi-encoder across 793K queries using a hybrid KL + InfoNCE loss — built the dataset and full tuning pipeline from scratch, recovering original nDCG.",
      tags: ["Distillation", "E5", "InfoNCE", "Retrieval"],
      color: "blue",
      code:
        "https://github.com/SKT799/Using-Knowledge-Distillation-For-Finetuning-Transformer-Based-Dense-Embedding-Model",
      demo: "https://youtu.be/6PGuzEoUKyU",
      glyph: "star-cluster",
    },
    {
      title: "Self Improving Agentic System",
      blurb:
        "A multi-robot warehouse routing simulation in Pygame using Q-learning, where agents learn dynamic obstacle avoidance and collision-free pathfinding in a stochastic environment.",
      tags: ["Reinforcement Learning", "Q-Learning", "Pygame", "Multi-Agent"],
      color: "yellow",
      code:
        "https://github.com/SKT799/Autonomous-Multi-Robot-Pathfinding-using-Reinforcement-Learning",
      demo: "https://youtu.be/x0QCzsvAkkA",
      glyph: "orbit",
    },
    {
      title: "Tumor Detection in MRI with ResNet-50",
      blurb:
        "Transfer learning with a fine-tuned ResNet-50 to classify and detect tumors in brain MRI scans — a medical-imaging deep learning pipeline from preprocessing to evaluation.",
      tags: ["Transfer Learning", "ResNet-50", "CNN", "Medical Imaging"],
      color: "blue",
      code:
        "https://github.com/SKT799/Using-Transfer-Learning-With-ResNet50-To-Detect-Tumor-In-MRI-Images",
      demo: "", // TODO
      glyph: "nebula",
    },
    {
      title: "32-bit MIPS Processor (Compiler-Level)",
      blurb:
        "A fully functional 32-bit MIPS processor designed in Verilog that runs complex programs — sorting, factorial, and array-maximum — assembled and executed at the compiler level.",
      tags: ["Verilog", "MIPS", "Computer Architecture", "HDL"],
      color: "orange",
      code:
        "https://github.com/SKT799/Processor-Architecture-Design-To-Run-Sorting-Factorial-Finding-Maximum-Of-Array-At-Compiler-Level",
      demo: "", // TODO
      glyph: "chip",
    },
  ],

  /* ---------- SKILLS SOLAR SYSTEM ----------
     4 planets, each its own color, with skills as orbiting satellites.    */
  skillSystems: [
    {
      planet: "LLM & NLP",
      color: "orange",
      satellites: [
        "NLP",
        "LLM Fine-Tuning",
        "Fine-tuning",
        "DPO",
        "RAG",
        "Agentic RAG",
        "Transformers",
        "Knowledge Distillation",
      ],
    },
    {
      planet: "ML & Deep Learning",
      color: "purple",
      satellites: [
        "Machine Learning",
        "Deep Learning",
        "Reinforcement Learning",
        "Computer Vision",
        "CNN",
        "PyTorch",
        "TensorFlow",
      ],
    },
    {
      planet: "Frameworks & Tools",
      color: "blue",
      satellites: [
        "Hugging Face",
        "LangGraph",
        "Vector Database",
        "FastAPI",
        "Scikit-learn",
        "Git",
      ],
    },
    {
      planet: "Languages & Core",
      color: "yellow",
      satellites: [
        "Python",
        "C",
        "NumPy",
        "Pandas",
        "Computer Architecture",
      ],
    },
  ],

  /* ---------- Education ---------- */
  education: {
    institute: "RGIPT, Institute of National Importance, Govt. of India",
    instituteNote: "Similar to the IITs — admission through IIT-JEE",
    degree: "B.Tech (CSE) + M.Tech (AI) — Integrated Dual Degree",
    place: "Bengaluru, Karnataka",
    date: "Dec 2021 – May 2026",
    gpa: "GPA: 7.34 / 10",
    coursework: [
      "Machine Learning", "Deep Learning", "Reinforcement Learning",
      "Natural Language Processing", "Computer Vision", "Operating Systems",
      "Data Structures", "Analysis of Algorithms", "Databases", "Statistics",
      "Probability", "Calculus", "Computer Networks", "Digital Electronics",
      "Quantum Physics", "IoT",
    ],
    thesis: {
      title: "Interpretable Dense Passage Retrieval (iDPR)",
      area: "Master's Thesis — Explainable AI",
      link: "https://drive.google.com/file/d/1OI6WHLT-t01ZQ17sw5FAmkUPxnRaumM5/view?usp=sharing", // full thesis (Google Drive)
      demo: "https://youtu.be/HHaEsCk8Zb8", // thesis demo video
      desc:
        "Bridging the interpretability gap in dense retrieval: a lightweight MLP token-weighting layer for query transparency, trained via MarginMSE distillation to recover 40–50% of failed queries on BEIR datasets while matching far larger models.",
    },
  },

  /* ---------- Awards ---------- */
  awards: [
    {
      title: "JEE Advanced Qualified",
      detail: "All-India Rank 22400 — top 2% nationally",
      year: "2021",
    },
    {
      title: "JEE Mains — Physics Excellence",
      detail: "99.88 percentile in the Physics section",
      year: "2021",
    },
    {
      title: "McM Award for Academic Excellence",
      detail: "Top 10% academic performance in the first semester",
      year: "2022",
    },
    {
      title: "Meta Hacker Cup",
      detail: "Ranked 3530 in Round 1 of the 2025 Meta Hacker Cup",
      year: "2025",
    },
  ],

  /* ---------- Certifications (rendered with company logos) ---------- */
  certifications: [
    {
      name: "Fundamentals of Accelerated Computing with CUDA Python",
      issuer: "NVIDIA",
      brand: "nvidia",
      link: "https://learn.nvidia.com/certificates?id=Qv4e8u3zTz-wySP0DKvFCg",
    },
    {
      name: "Generative AI with Diffusion Models",
      issuer: "NVIDIA",
      brand: "nvidia",
      link: "https://learn.nvidia.com/certificates?id=NQxxrsl4S3OzyeW_ZkydoQ",
    },
    {
      name: "Applied Data Science with Python — Level 2",
      issuer: "IBM",
      brand: "ibm",
      link: "https://www.credly.com/badges/b8a1bc65-34b7-4850-b87b-51e9c3c77a3c",
    },
    {
      name: "Artificial Intelligence Fundamentals",
      issuer: "IBM",
      brand: "ibm",
      link: "https://www.credly.com/badges/348026a2-7fec-437f-b9cd-d6b145254c29/print",
    },
    {
      name: "Google AI Essentials",
      issuer: "Google",
      brand: "google",
      link: "https://www.coursera.org/account/accomplishments/verify/JZ0M7JF28EU3",
    },
  ],

  /* ---------- Extracurriculars & Hobbies ---------- */
  hobbies: [
    {
      title: "Teaching Volunteer",
      org: "Gyanarpan · Project Amethi",
      desc: "Empowering underprivileged students with free education.",
      glyph: "teach",
    },
    {
      title: "Video Editing",
      org: "Creative Craft",
      desc: "I love video editing and motion graphics — telling stories frame by frame.",
      link: "https://youtu.be/iS_oDiOaqg8?si=kD4eP9NIa1jSxebg",
      linkText: "Watch my short film",
      glyph: "video",
    },
    {
      title: "Studying Physics",
      org: "Lifelong Curiosity",
      desc: "Exploring physics for the sheer love of how the universe works.",
      glyph: "atom",
    },
  ],

  /* ---------- Quick stats for the hero ---------- */
  stats: [
    { value: "1 Paper", label: "Published · IEEE" },
    { value: "1 Paper", label: "Under Review · EMNLP" },
  ],
};

window.CONFIG = CONFIG;
