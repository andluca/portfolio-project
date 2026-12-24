import type { z } from "zod";
import { StopsSchema } from "./schema";

/**
 * Every stop on the walk. Draft copy, refined hands-on in the design pass.
 * Order here doesn't matter. Read stops through `walkStops` in domain/stops, which orders them by date.
 * Placeholder dates (`isDatePlaceholder`) keep a stop in its best-known position until André confirms them.
 */
const raw = [
  {
    id: "etec",
    org: "ETEC",
    kind: "education",
    emphasis: "regular",
    place: "rio-preto",
    start: "2020-02",
    end: "2022-12",
    role: { en: "technician in systems development", pt: "técnico em desenvolvimento de sistemas" },
    summary: {
      en: "My first contact with programming. I had strong academic results and achievements like medals at OBMEP and Canguru. Key to my path to Unicamp.",
      pt: "Meu primeiro contato com a programação. Tive bons resultados acadêmicos e conquistas como medalhas da OBMEP e do Canguru. Fundamental pro meu caminho até a Unicamp.",
    },
    details: {
      en: "This is where I first came into contact with programming: the technical course in systems development is what opened my horizons and brought me to where I am today. I was a model student: I passed the entrance exam in first place in the region, earned excellent grades throughout the course, and won a bronze medal at OBMEP, plus two silver medals at Canguru. That experience was key to the path that took me to Unicamp.",
      pt: "Aqui foi onde tive meu primeiro contato com a programação: o curso técnico em desenvolvimento de sistemas foi o que abriu meus horizontes e me permitiu estar aqui hoje. Fui um aluno exemplar, passei no vestibulinho na primeira colocação regional, tirei ótimas notas durante o curso e consegui uma medalha de bronze da OBMEP, além de duas medalhas de prata do Canguru. Essa experiência foi fundamental pro caminho que me levou à Unicamp.",
    },
    tags: [],
    inside: {
      highlights: [
        { value: { en: "1st place", pt: "1º lugar" }, label: { en: "entrance exam, in the region", pt: "vestibulinho, na região" } },
        { value: { en: "Bronze", pt: "Bronze" }, label: { en: "OBMEP · 2021", pt: "OBMEP · 2021" } },
        { value: { en: "Silver", pt: "Prata" }, label: { en: "Canguru · 2021", pt: "Canguru · 2021" } },
        { value: { en: "Silver", pt: "Prata" }, label: { en: "Canguru · 2022", pt: "Canguru · 2022" } },
      ],
      story: [
        {
          en: "This is where I first came into contact with programming: the technical course in systems development is what opened my horizons and brought me to where I am today.",
          pt: "Aqui foi onde tive meu primeiro contato com a programação: o curso técnico em desenvolvimento de sistemas foi o que abriu meus horizontes e me permitiu estar aqui hoje.",
        },
        {
          en: "I was a model student: I passed the entrance exam in first place in the region, earned excellent grades throughout the course, and won a bronze medal at OBMEP, plus two silver medals at Canguru. That experience was key to the path that took me to Unicamp.",
          pt: "Fui um aluno exemplar, passei no vestibulinho na primeira colocação regional, tirei ótimas notas durante o curso e consegui uma medalha de bronze da OBMEP, além de duas medalhas de prata do Canguru. Essa experiência foi fundamental pro caminho que me levou à Unicamp.",
        },
      ],
    },
  },
  {
    id: "tcc",
    org: "Investyo",
    kind: "project",
    emphasis: "minor",
    place: "rio-preto",
    start: "2022-11",
    role: { en: "final project (TCC) · ETEC", pt: "TCC · ETEC" },
    summary: {
      en: "Investyo, my final project at ETEC: an app that teaches beginners how finance and investing work. Presented in November 2022.",
      pt: "Investyo, meu TCC na ETEC: um aplicativo que ensina iniciantes como funcionam finanças e investimentos. Apresentado em novembro de 2022.",
    },
    details: {
      en: "For my final project in the technical course in systems development, I built Investyo with two classmates: an app for financial education, presented in November 2022. Our research looked at what financial literacy means, understanding the market's information and terms, and how it affects people and organizations. The app brings it to beginners, with investment simulators, fee calculators and short videos explaining the market's terms and methods.",
      pt: "No TCC do curso técnico em desenvolvimento de sistemas, desenvolvi o Investyo com dois colegas: um aplicativo de educação financeira, apresentado em novembro de 2022. A pesquisa olhou para o que é educação financeira, entender as informações e os termos do mercado, e como ela afeta pessoas e organizações. O aplicativo leva isso a quem está começando, com simuladores de investimento, calculadoras de taxas e vídeos curtos que explicam os termos e os métodos do mercado.",
    },
    tags: [],
    inside: {
      highlights: [
        { value: { en: "App", pt: "App" }, label: { en: "financial education", pt: "educação financeira" } },
        { value: { en: "3", pt: "3" }, label: { en: "people on the team", pt: "pessoas no time" } },
        { value: { en: "Simulators", pt: "Simuladores" }, label: { en: "investments", pt: "investimentos" } },
        { value: { en: "Calculators", pt: "Calculadoras" }, label: { en: "fees", pt: "taxas" } },
      ],
      story: [
        {
          en: "For my final project in the technical course in systems development, I built Investyo with two classmates: an app for financial education, presented in November 2022.",
          pt: "No TCC do curso técnico em desenvolvimento de sistemas, desenvolvi o Investyo com dois colegas: um aplicativo de educação financeira, apresentado em novembro de 2022.",
        },
        {
          en: "Our research looked at what financial literacy means, understanding the market's information and terms, and how it affects people and organizations. The app brings it to beginners, with investment simulators, fee calculators and short videos explaining the market's terms and methods.",
          pt: "A pesquisa olhou para o que é educação financeira, entender as informações e os termos do mercado, e como ela afeta pessoas e organizações. O aplicativo leva isso a quem está começando, com simuladores de investimento, calculadoras de taxas e vídeos curtos que explicam os termos e os métodos do mercado.",
        },
      ],
    },
  },
  {
    id: "unicamp",
    org: "Unicamp",
    kind: "education",
    emphasis: "regular",
    place: "campinas",
    start: "2023-03",
    end: "2027",
    role: { en: "BSc computer science", pt: "bacharelado em ciência da computação" },
    summary: {
      en: "In 2023 I arrived at Unicamp as a bicho, as freshmen are called here: disoriented, facing a new city and a new life, at the start of a journey I'm still on. So far I consider it the best decision I've made: the challenges and lessons I've had are fundamental, and they shape who I am today, personally and professionally.",
      pt: "Em 2023 cheguei na Unicamp como um bicho (calouro), desorientado, enfrentando uma nova cidade e uma nova vivência, iniciando uma jornada em que continuo até hoje. Até o momento, considero minha decisão mais acertada: os desafios e aprendizados que tive são fundamentais e moldam meu caráter pessoal e profissional de hoje em dia.",
    },
    details: {
      en: "In 2023 I arrived at Unicamp as a bicho, as freshmen are called here: disoriented, facing a new city and a new life, at the start of a journey I'm still on. So far I consider it the best decision I've made: the challenges and lessons I've had are fundamental, and they shape who I am today, personally and professionally. I joined student organizations like the computing athletics association, made friends, took part in competitive programming and hackathons, and met people I still build ventures with today. I got involved in research that introduced me to the scientific method, and took courses that changed how I see computing, which made me grow immeasurably as a professional. All my technical and leadership ability comes from years of living Unicamp.",
      pt: "Em 2023 cheguei na Unicamp como um bicho (calouro), desorientado, enfrentando uma nova cidade e uma nova vivência, iniciando uma jornada em que continuo até hoje. Até o momento, considero minha decisão mais acertada: os desafios e aprendizados que tive são fundamentais e moldam meu caráter pessoal e profissional de hoje em dia. Passei por entidades como a atlética da computação, fiz amizades, participei de programação competitiva e hackathons, e conheci pessoas com quem empreendo até hoje. Me envolvi em pesquisas que me apresentaram o método científico e estudei disciplinas que mudaram minha visão de computação, o que me fez evoluir como profissional de maneira imensurável. Toda a minha capacidade técnica e de liderança vem de anos de vivência na Unicamp.",
    },
    tags: [],
    inside: {
      highlights: [
        { value: { en: "2023", pt: "2023" }, label: { en: "the year I arrived", pt: "o ano em que cheguei" } },
        { value: { en: "Athletics", pt: "Atlética" }, label: { en: "computing student association", pt: "da computação" } },
        { value: { en: "Hackathons", pt: "Hackathons" }, label: { en: "and competitive programming", pt: "e programação competitiva" } },
        { value: { en: "Partners", pt: "Parceiros" }, label: { en: "I still build ventures with", pt: "com quem empreendo até hoje" } },
      ],
      story: [
        {
          en: "In 2023 I arrived at Unicamp as a bicho, as freshmen are called here: disoriented, facing a new city and a new life, at the start of a journey I'm still on. So far I consider it the best decision I've made: the challenges and lessons I've had are fundamental, and they shape who I am today, personally and professionally.",
          pt: "Em 2023 cheguei na Unicamp como um bicho (calouro), desorientado, enfrentando uma nova cidade e uma nova vivência, iniciando uma jornada em que continuo até hoje. Até o momento, considero minha decisão mais acertada: os desafios e aprendizados que tive são fundamentais e moldam meu caráter pessoal e profissional de hoje em dia.",
        },
        {
          en: "I joined student organizations like the computing athletics association, made friends, took part in competitive programming and hackathons, and met people I still build ventures with today. I got involved in research that introduced me to the scientific method, and took courses that changed how I see computing, which made me grow immeasurably as a professional. All my technical and leadership ability comes from years of living Unicamp.",
          pt: "Passei por entidades como a atlética da computação, fiz amizades, participei de programação competitiva e hackathons, e conheci pessoas com quem empreendo até hoje. Me envolvi em pesquisas que me apresentaram o método científico e estudei disciplinas que mudaram minha visão de computação, o que me fez evoluir como profissional de maneira imensurável. Toda a minha capacidade técnica e de liderança vem de anos de vivência na Unicamp.",
        },
      ],
    },
  },
  {
    id: "symtropy",
    org: "Symtropy",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2023-07",
    end: "2024-08",
    role: { en: "from trainee to systems architect", pt: "de trainee a arquiteto de sistemas" },
    summary: {
      en: "Still in my first semester at Unicamp, I went looking for my first job. After 4 months of searching, I got the chance to join a small software factory with a very large and diverse catalog of clients. That put me in touch with all kinds of problems, and started the generalist profile I carry to this day.",
      pt: "Ainda no primeiro semestre na Unicamp, procurei minha primeira experiência. Depois de 4 meses buscando, tive a oportunidade de integrar uma pequena fábrica de software com um catálogo bem grande e diverso de clientes. Por isso, tive contato com diversos tipos de problema, iniciando o perfil generalista que carrego até o presente.",
    },
    details: {
      en: "Symtropy left a deep mark on my professional profile. It was a lean team handling more than 10 clients: in my very first job, I already had to become versatile and take on every kind of software challenge. I joined as a trainee, since I couldn't take an internship yet, and within a few months I was recognized and became a junior developer. For my level of experience I delivered very well, and I was always finding bugs and technical debt and documenting them. That pattern got noticed, and a few months later they recognized my ability to write and to understand problems, so I became a kind of systems architect. I finished my time there designing systems from the client's requirements and delegating tasks to the developers. It was little more than a year, but it felt like a lifetime: a very diverse experience that laid the foundation of my generalist profile, used to building everything software touches and to learning on demand. I don't turn down any project; I just ask for some time to study first.",
      pt: "A Symtropy foi muito marcante pro meu perfil profissional. Era um time enxuto que lidava com mais de 10 clientes: logo na primeira experiência, já tive que me tornar polivalente e lidar com todo tipo de desafio em software. Entrei como trainee, pois ainda não podia estagiar, e em alguns meses recebi o reconhecimento e virei desenvolvedor júnior. Pra minha experiência, tive uma entrega muito boa, além de sempre achar bugs e débitos técnicos e documentá-los. Esse padrão foi percebido, e em mais alguns meses reconheceram minha capacidade de redigir textos e compreender problemas, então virei uma espécie de arquiteto de sistemas. Finalizei meu tempo na empresa arquitetando sistemas a partir dos requisitos do cliente e delegando tarefas para os desenvolvedores. Foi pouco mais de um ano, mas pareceu uma vida: uma vivência muito diversa que fundamentou o meu perfil generalista, acostumado a construir tudo que tange ao software e a aprender sob demanda. Não nego nenhum projeto, só peço um tempo de estudo antes.",
    },
    tags: ["TypeScript", "Node.js", "React", "Next.js"],
    inside: {
      highlights: [
        { value: { en: "10+", pt: "10+" }, label: { en: "clients, one lean team", pt: "clientes, num time enxuto" } },
        { value: { en: "Junior", pt: "Júnior" }, label: { en: "within a few months", pt: "em alguns meses" } },
        { value: { en: "Architect", pt: "Arquiteto" }, label: { en: "of systems, in the last 5 months", pt: "de sistemas, nos últimos 5 meses" } },
        { value: { en: "Generalist", pt: "Generalista" }, label: { en: "the profile that started here", pt: "o perfil que começou aqui" } },
      ],
      story: [
        {
          en: "Symtropy left a deep mark on my professional profile. It was a lean team handling more than 10 clients: in my very first job, I already had to become versatile and take on every kind of software challenge.",
          pt: "A Symtropy foi muito marcante pro meu perfil profissional. Era um time enxuto que lidava com mais de 10 clientes: logo na primeira experiência, já tive que me tornar polivalente e lidar com todo tipo de desafio em software.",
        },
        {
          en: "I joined as a trainee, since I couldn't take an internship yet, and within a few months I was recognized and became a junior developer. For my level of experience I delivered very well, and I was always finding bugs and technical debt and documenting them. That pattern got noticed, and a few months later they recognized my ability to write and to understand problems, so I became a kind of systems architect. I finished my time there designing systems from the client's requirements and delegating tasks to the developers.",
          pt: "Entrei como trainee, pois ainda não podia estagiar, e em alguns meses recebi o reconhecimento e virei desenvolvedor júnior. Pra minha experiência, tive uma entrega muito boa, além de sempre achar bugs e débitos técnicos e documentá-los. Esse padrão foi percebido, e em mais alguns meses reconheceram minha capacidade de redigir textos e compreender problemas, então virei uma espécie de arquiteto de sistemas. Finalizei meu tempo na empresa arquitetando sistemas a partir dos requisitos do cliente e delegando tarefas para os desenvolvedores.",
        },
        {
          en: "It was little more than a year, but it felt like a lifetime: a very diverse experience that laid the foundation of my generalist profile, used to building everything software touches and to learning on demand. I don't turn down any project; I just ask for some time to study first.",
          pt: "Foi pouco mais de um ano, mas pareceu uma vida: uma vivência muito diversa que fundamentou o meu perfil generalista, acostumado a construir tudo que tange ao software e a aprender sob demanda. Não nego nenhum projeto, só peço um tempo de estudo antes.",
        },
      ],
    },
  },
  {
    id: "advolve",
    org: "Advolve",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2024-08",
    end: "2025-06",
    role: { en: "software engineering · from intern to trainee", pt: "engenharia de software · de estagiário a trainee" },
    summary: {
      en: "At Advolve I polished my professional profile. The dynamic startup environment, the all-senior software team I joined and the agile mindset were incredible for my experience, and got me used to being good at whatever was needed, without limiting myself.",
      pt: "Na Advolve, lapidei meu perfil profissional. O ambiente dinâmico de startup, o time de software inteiro sênior que integrei e as noções ágeis foram incríveis pra minha experiência, me acostumando a ser bom no que fosse necessário, sem me limitar.",
    },
    details: {
      en: "Advolve was my first experience in a true startup. I joined as an intern, responsible for creating the templates of Creative Studio, an AI engine for ad creatives. Within a few months I was recognized and promoted to a kind of trainee, taking ownership of the solutions around Creative Studio and already delivering tasks end to end. It was there that I got used to agile methodology and Scrum. My technical ability was also polished a lot by being part of a team of seniors, who mentored me and pushed me beyond my limits at the time, and I had to become ever more versatile and ready to learn.",
      pt: "A Advolve foi onde tive minha primeira experiência numa verdadeira startup. Entrei como estagiário, responsável pela criação dos templates do Creative Studio, uma máquina de criativos com IA. Em poucos meses fui reconhecido e promovido pra uma espécie de trainee, assumindo ownership das soluções envolvendo o Creative Studio e já entregando tarefas de ponta a ponta. Foi nesse ambiente que me acostumei com a metodologia ágil e o Scrum. Além disso, tive minha capacidade técnica muito lapidada por integrar um time de seniores, que me tutelaram e me incentivaram a ir além dos meus limites da época, e tive que me tornar cada vez mais versátil e preparado pra aprender.",
    },
    tags: ["Python", "Monorepo", "REST APIs"],
    inside: {
      highlights: [
        { value: { en: "Creative Studio", pt: "Creative Studio" }, label: { en: "templates for ads made with AI", pt: "templates pra criativos com IA" } },
        { value: { en: "Ownership", pt: "Ownership" }, label: { en: "from intern to end-to-end delivery", pt: "de estagiário a entregas de ponta a ponta" } },
        { value: { en: "Seniors", pt: "Seniores" }, label: { en: "the whole team I learned from", pt: "o time inteiro com quem aprendi" } },
        { value: { en: "Scrum", pt: "Scrum" }, label: { en: "and agile, for real", pt: "e a metodologia ágil, na prática" } },
      ],
      story: [
        {
          en: "Advolve was my first experience in a true startup. I joined as an intern, responsible for creating the templates of Creative Studio, an AI engine for ad creatives. Within a few months I was recognized and promoted to a kind of trainee, taking ownership of the solutions around Creative Studio and already delivering tasks end to end.",
          pt: "A Advolve foi onde tive minha primeira experiência numa verdadeira startup. Entrei como estagiário, responsável pela criação dos templates do Creative Studio, uma máquina de criativos com IA. Em poucos meses fui reconhecido e promovido pra uma espécie de trainee, assumindo ownership das soluções envolvendo o Creative Studio e já entregando tarefas de ponta a ponta.",
        },
        {
          en: "It was there that I got used to agile methodology and Scrum. My technical ability was also polished a lot by being part of a team of seniors, who mentored me and pushed me beyond my limits at the time, and I had to become ever more versatile and ready to learn.",
          pt: "Foi nesse ambiente que me acostumei com a metodologia ágil e o Scrum. Além disso, tive minha capacidade técnica muito lapidada por integrar um time de seniores, que me tutelaram e me incentivaram a ir além dos meus limites da época, e tive que me tornar cada vez mais versátil e preparado pra aprender.",
        },
      ],
    },
  },
  {
    id: "all-tax",
    org: "ALL TAX",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2025-06",
    end: "2025-10",
    role: { en: "software engineer · full stack", pt: "engenheiro de software · full stack" },
    summary: {
      en: "A short stay, as a full stack engineer: AI-powered microservices in Node.js and TypeScript.",
      pt: "Uma passagem curta, como engenheiro full stack: microsserviços com IA em Node.js e TypeScript.",
    },
    details: {
      en: "At ALL TAX I worked as a full stack software engineer on its platform: AI-powered microservices in Node.js and TypeScript, built with DDD, event-driven architecture and micro-frontends.",
      pt: "Na ALL TAX, trabalhei como engenheiro de software full stack na plataforma da empresa: microsserviços com IA em Node.js e TypeScript, construídos com DDD, arquitetura orientada a eventos e micro-frontends.",
    },
    tags: ["Node.js", "TypeScript", "DDD", "Event-driven", "Micro-frontends"],
    inside: {
      highlights: [
        { value: { en: "Full stack", pt: "Full stack" }, label: { en: "from services to screens", pt: "dos serviços às telas" } },
        { value: { en: "Microservices", pt: "Microsserviços" }, label: { en: "with AI, in Node.js and TypeScript", pt: "com IA, em Node.js e TypeScript" } },
        { value: { en: "Events", pt: "Eventos" }, label: { en: "and DDD in the architecture", pt: "e DDD na arquitetura" } },
        { value: { en: "Micro-frontends", pt: "Micro-frontends" }, label: { en: "in the interface", pt: "na interface" } },
      ],
      story: [
        {
          en: "At ALL TAX I worked as a full stack software engineer on its platform: AI-powered microservices in Node.js and TypeScript, built with DDD, event-driven architecture and micro-frontends.",
          pt: "Na ALL TAX, trabalhei como engenheiro de software full stack na plataforma da empresa: microsserviços com IA em Node.js e TypeScript, construídos com DDD, arquitetura orientada a eventos e micro-frontends.",
        },
      ],
    },
  },
  {
    id: "evidenceone",
    org: "EvidenceOne",
    kind: "work",
    emphasis: "landmark",
    place: "campinas",
    start: "2025-10",
    end: "now",
    role: { en: "co-founder · engineering lead", pt: "cofundador · líder de engenharia" },
    summary: {
      en: "My product: an AI assistant that answers clinical questions from scientific evidence, with the sources cited. I co-founded it, built it from zero and lead its engineering.",
      pt: "Meu produto: um assistente de IA que responde perguntas clínicas com base em evidência científica, citando as fontes. Cofundei, construí do zero e lidero a engenharia.",
    },
    details: {
      en: "EvidenceOne is my product: an AI assistant for evidence-based medicine. A doctor asks a clinical question the way they would ask a colleague, and the answer comes in seconds, with its sources cited. Doctors, residents and medical students use it on the web, by message, and inside other health platforms. It has 1,000 users today. I co-founded it in October 2025 and have led its engineering since. It started as RAG: I built a pipeline that processed more than 100,000 medical documents. Then the product pivoted, from searching a fixed archive to an agent that looks for the evidence live. 93% of the backend's commits are mine. I led its migration from FastAPI to NestJS and built the infrastructure on AWS. I designed an event-driven architecture with RabbitMQ and 32 workers in parallel. To take EvidenceOne into other health systems, I built the B2B chat SDK: one component any platform can embed, published on npm and now in version 4. It was the first project where I had full freedom and ownership, and where I put everything I had learned before into practice, with great results that I still want to beat.",
      pt: "A EvidenceOne é meu produto: um assistente de IA pra medicina baseada em evidências. O médico faz uma pergunta clínica como faria a um colega, e a resposta vem em segundos, com as fontes citadas. Médicos, residentes e estudantes de medicina usam na web, por mensagem e dentro de outras plataformas de saúde. Hoje são 1.000 usuários. Cofundei a empresa em outubro de 2025 e lidero a engenharia desde então. Tudo começou com RAG: construí um pipeline que processou mais de 100 mil documentos médicos. Depois o produto pivotou, da busca num acervo fixo pra um agente que procura a evidência ao vivo. 93% dos commits do backend são meus. Liderei a migração de FastAPI pra NestJS e construí a infraestrutura na AWS. Desenhei uma arquitetura orientada a eventos, com RabbitMQ e 32 workers em paralelo. Pra levar a EvidenceOne pra dentro de outros sistemas de saúde, criei o SDK de chat B2B: um componente que qualquer plataforma incorpora, publicado no npm e já na versão 4. Foi o primeiro projeto em que tive total liberdade e ownership, e onde botei em prática tudo que aprendi anteriormente, conseguindo ótimos resultados, que ainda quero superar.",
    },
    tags: ["NestJS", "FastAPI", "TypeScript", "LLM agents", "RAG"],
    stats: [
      { value: { en: "1,000", pt: "1.000" }, label: { en: "users", pt: "usuários" } },
      { value: { en: "93%", pt: "93%" }, label: { en: "of backend commits", pt: "dos commits de backend" } },
      { value: { en: "v4", pt: "v4" }, label: { en: "SDK on npm", pt: "SDK no npm" } },
    ],
    inside: {
      site: "https://www.evidence1.com",
      highlights: [
        { value: { en: "1,000", pt: "1.000" }, label: { en: "users, one pixel each on the panel", pt: "usuários, um pixel pra cada no painel" } },
        { value: { en: "100k+", pt: "100k+" }, label: { en: "medical documents in the first RAG", pt: "documentos médicos no primeiro RAG" } },
        { value: { en: "32", pt: "32" }, label: { en: "workers in parallel on the queue", pt: "workers em paralelo na fila" } },
        { value: { en: "v4", pt: "v4" }, label: { en: "of the B2B chat SDK, on npm", pt: "do SDK de chat B2B, no npm" } },
      ],
      story: [
        {
          en: "EvidenceOne is my product: an AI assistant for evidence-based medicine. A doctor asks a clinical question the way they would ask a colleague, and the answer comes in seconds, with its sources cited. Doctors, residents and medical students use it on the web, by message, and inside other health platforms. It has 1,000 users today.",
          pt: "A EvidenceOne é meu produto: um assistente de IA pra medicina baseada em evidências. O médico faz uma pergunta clínica como faria a um colega, e a resposta vem em segundos, com as fontes citadas. Médicos, residentes e estudantes de medicina usam na web, por mensagem e dentro de outras plataformas de saúde. Hoje são 1.000 usuários.",
        },
        {
          en: "I co-founded it in October 2025 and have led its engineering since. It started as RAG: I built a pipeline that processed more than 100,000 medical documents. Then the product pivoted, from searching a fixed archive to an agent that looks for the evidence live.",
          pt: "Cofundei a empresa em outubro de 2025 e lidero a engenharia desde então. Tudo começou com RAG: construí um pipeline que processou mais de 100 mil documentos médicos. Depois o produto pivotou, da busca num acervo fixo pra um agente que procura a evidência ao vivo.",
        },
        {
          en: "93% of the backend's commits are mine. I led its migration from FastAPI to NestJS and built the infrastructure on AWS. I designed an event-driven architecture with RabbitMQ and 32 workers in parallel.",
          pt: "93% dos commits do backend são meus. Liderei a migração de FastAPI pra NestJS e construí a infraestrutura na AWS. Desenhei uma arquitetura orientada a eventos, com RabbitMQ e 32 workers em paralelo.",
        },
        {
          en: "To take EvidenceOne into other health systems, I built the B2B chat SDK: one component any platform can embed, published on npm and now in version 4.",
          pt: "Pra levar a EvidenceOne pra dentro de outros sistemas de saúde, criei o SDK de chat B2B: um componente que qualquer plataforma incorpora, publicado no npm e já na versão 4.",
        },
        {
          en: "It was the first project where I had full freedom and ownership, and where I put everything I had learned before into practice, with great results that I still want to beat.",
          pt: "Foi o primeiro projeto em que tive total liberdade e ownership, e onde botei em prática tudo que aprendi anteriormente, conseguindo ótimos resultados, que ainda quero superar.",
        },
      ],
    },
  },
  {
    id: "doctor-assistant",
    org: "Doctor Assistant",
    kind: "work",
    emphasis: "landmark",
    place: "campinas",
    start: "2026-05",
    end: "now",
    role: { en: "engineering · product · reliability", pt: "engenharia · produto · confiabilidade" },
    summary: {
      en: "I'm at the core of the development and product of an AI medical scribe. I built its biggest additions since I joined: subscriptions, access control and reliability.",
      pt: "Estou no centro do desenvolvimento e do produto de um scribe médico com IA. Construí as maiores novidades desde que entrei: assinaturas, controle de acesso e confiabilidade.",
    },
    details: {
      en: "Doctor Assistant is an AI medical scribe: it listens to the consultation and, in seconds, hands the doctor a structured clinical record to review. I'm at the core of its development and of the product: three out of every four backend commits since June 2026 are mine, and I take each feature from the spec to the screen. I built the free plan and the subscriptions: usage limits, checkout, the plans page, and the whole life of a subscription, from the first payment to the cancellation. I built the backoffice's access control, with roles, a scope for each partner and an audit log. And I put EvidenceOne inside the platform, through the SDK I had created. I also look after its reliability. About 22 reports a week used to get stuck after the consultation. With a transactional outbox, idempotent uploads and ingestion split from processing, this last one together with the team, that fell to about zero, duplicate reports fell by half, and 1.1 million events were published without a single failure. To keep it that way, I built a quality gates platform from zero. It reproduces each bug before its fix ships, and takes parts of the system down on purpose to see if it recovers. And I processed and put on screen a graph (a DAG) of more than 2.2 million medical concepts, organized by hierarchy: you search for a term and move through everything above and below it. With an in-memory cache, navigating it went from O(n×depth) to O(1).",
      pt: "O Doctor Assistant é um scribe médico com IA: escuta a consulta e, em segundos, entrega ao médico um registro clínico estruturado pra revisar. Estou no centro do desenvolvimento e do produto: três em cada quatro commits do backend desde junho de 2026 são meus, e levo cada funcionalidade da especificação até a tela. Construí o plano gratuito e as assinaturas: limites de uso, pagamento, página de planos e a vida inteira de uma assinatura, do primeiro pagamento ao cancelamento. Construí o controle de acesso do backoffice, com papéis, escopo por parceiro e registro de auditoria. E coloquei a EvidenceOne dentro da plataforma, pelo SDK que eu tinha criado. Também cuido da confiabilidade. Cerca de 22 relatórios por semana travavam depois da consulta. Com um outbox transacional, uploads idempotentes e a ingestão separada do processamento, esta última junto com o time, isso caiu pra perto de zero, os relatórios duplicados caíram pela metade e 1,1 milhão de eventos foram publicados sem nenhuma falha. Pra continuar assim, construí do zero uma plataforma de quality gates. Ela reproduz cada bug antes de a correção ir pra produção, e derruba partes do sistema de propósito pra ver se ele se recupera. E tratei e coloquei na tela um grafo (um DAG) com mais de 2,2 milhões de conceitos médicos, organizado por hierarquia: você busca um termo e navega por tudo que está acima e abaixo dele. Com cache em memória, essa navegação foi de O(n×profundidade) pra O(1).",
    },
    tags: ["Transactional outbox", "Idempotency", "Reliability"],
    stats: [
      { value: { en: "76%", pt: "76%" }, label: { en: "of backend commits since June", pt: "dos commits do backend desde junho" } },
      { value: { en: "22→0", pt: "22→0" }, label: { en: "stuck reports a week", pt: "relatórios travados por semana" } },
      { value: { en: "1.1M", pt: "1,1M" }, label: { en: "events, 0 failed", pt: "eventos, 0 falhas" } },
    ],
    inside: {
      site: "https://doctorassistant.ai",
      highlights: [
        { value: { en: "76%", pt: "76%" }, label: { en: "of backend commits since June 2026", pt: "dos commits de backend desde junho de 2026" } },
        { value: { en: "22→0", pt: "22→0" }, label: { en: "stuck reports a week", pt: "relatórios travados por semana" } },
        { value: { en: "1.1M", pt: "1,1M" }, label: { en: "events published, 0 failed", pt: "eventos publicados, 0 falhas" } },
        { value: { en: "2.2M+", pt: "2,2M+" }, label: { en: "medical concepts in a DAG, navigated in O(1)", pt: "conceitos médicos num DAG, navegados em O(1)" } },
      ],
      story: [
        {
          en: "Doctor Assistant is an AI medical scribe: it listens to the consultation and, in seconds, hands the doctor a structured clinical record to review. I'm at the core of its development and of the product: three out of every four backend commits since June 2026 are mine, and I take each feature from the spec to the screen.",
          pt: "O Doctor Assistant é um scribe médico com IA: escuta a consulta e, em segundos, entrega ao médico um registro clínico estruturado pra revisar. Estou no centro do desenvolvimento e do produto: três em cada quatro commits do backend desde junho de 2026 são meus, e levo cada funcionalidade da especificação até a tela.",
        },
        {
          en: "I built the free plan and the subscriptions: usage limits, checkout, the plans page, and the whole life of a subscription, from the first payment to the cancellation. I built the backoffice's access control, with roles, a scope for each partner and an audit log. And I put EvidenceOne inside the platform, through the SDK I had created.",
          pt: "Construí o plano gratuito e as assinaturas: limites de uso, pagamento, página de planos e a vida inteira de uma assinatura, do primeiro pagamento ao cancelamento. Construí o controle de acesso do backoffice, com papéis, escopo por parceiro e registro de auditoria. E coloquei a EvidenceOne dentro da plataforma, pelo SDK que eu tinha criado.",
        },
        {
          en: "I also look after its reliability. About 22 reports a week used to get stuck after the consultation. With a transactional outbox, idempotent uploads and ingestion split from processing, this last one together with the team, that fell to about zero, duplicate reports fell by half, and 1.1 million events were published without a single failure.",
          pt: "Também cuido da confiabilidade. Cerca de 22 relatórios por semana travavam depois da consulta. Com um outbox transacional, uploads idempotentes e a ingestão separada do processamento, esta última junto com o time, isso caiu pra perto de zero, os relatórios duplicados caíram pela metade e 1,1 milhão de eventos foram publicados sem nenhuma falha.",
        },
        {
          en: "To keep it that way, I built a quality gates platform from zero. It reproduces each bug before its fix ships, and takes parts of the system down on purpose to see if it recovers.",
          pt: "Pra continuar assim, construí do zero uma plataforma de quality gates. Ela reproduz cada bug antes de a correção ir pra produção, e derruba partes do sistema de propósito pra ver se ele se recupera.",
        },
        {
          en: "And I processed and put on screen a graph (a DAG) of more than 2.2 million medical concepts, organized by hierarchy: you search for a term and move through everything above and below it. With an in-memory cache, navigating it went from O(n×depth) to O(1).",
          pt: "E tratei e coloquei na tela um grafo (um DAG) com mais de 2,2 milhões de conceitos médicos, organizado por hierarquia: você busca um termo e navega por tudo que está acima e abaixo dele. Com cache em memória, essa navegação foi de O(n×profundidade) pra O(1).",
        },
      ],
    },
  },
  {
    id: "lenepresentes",
    org: "LenePresentes",
    kind: "project",
    emphasis: "minor",
    place: "campinas",
    start: "2026-07",
    isDatePlaceholder: true,
    role: { en: "e-commerce for a real shop", pt: "e-commerce para uma loja de verdade" },
    summary: { en: "An e-commerce running for a real shop.", pt: "Um e-commerce no ar para uma loja de verdade." },
    details: { en: "An e-commerce running for a real shop.", pt: "Um e-commerce no ar para uma loja de verdade." },
    tags: [],
  },
  {
    id: "ilexinventory",
    org: "IlexInventory",
    kind: "project",
    emphasis: "minor",
    place: "campinas",
    start: "2026-08",
    isDatePlaceholder: true,
    role: { en: "FIFO inventory ledger", pt: "controle de estoque FIFO" },
    summary: { en: "A FIFO inventory ledger.", pt: "Um controle de estoque FIFO." },
    details: {
      en: "A FIFO inventory ledger, with its design decisions recorded.",
      pt: "Um controle de estoque FIFO, com as decisões de design registradas.",
    },
    tags: [],
  },
  {
    id: "next",
    kind: "next",
    // The scene draws no building for kind `next`, so emphasis has no effect here.
    emphasis: "regular",
    place: "road",
    start: "2027",
    role: { en: "the rest of the horizon", pt: "o resto do horizonte" },
    summary: {
      en: "Graduating at Unicamp in 2027. The path keeps going, and the next stop could be yours.",
      pt: "Formatura na Unicamp em 2027. O caminho continua, e a próxima parada pode ser a sua.",
    },
    details: {
      en: "The path keeps going past graduation. If you're building something worth walking toward, let's talk.",
      pt: "O caminho continua depois da formatura. Se você está construindo algo que vale a caminhada, vamos conversar.",
    },
    tags: [],
  },
] satisfies z.input<typeof StopsSchema>;

// Parsed at import, so invalid content fails the build.
export const stopEntries = StopsSchema.parse(raw);
