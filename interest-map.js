(function(){
  const entries={
    ai:{
      kicker:"AI & INTELLIGENT SYSTEMS",
      title:"Machines that can act in the world — Physical AI",
      question:"Lab robotics, sensor feedback, and self-driving labs that adapt experiments to new results.",
      label:"Robotics and autonomous labs →",
      href:"interests.html#robotics"
    },
    bio:{
      kicker:"COMPUTATIONAL BIOLOGY & MEDICINE",
      title:"Using computation to read biology — Biological AI",
      question:"Gene expression, microscopy, and AI models that predict treatment response.",
      label:"My research →",
      href:"work.html#research-title"
    },
    policy:{
      kicker:"AI SAFETY & POLICY",
      title:"AI safety and public policy",
      question:"Testing AI for scientific errors and setting standards for human review in healthcare.",
      label:"AI safety and policy readings →",
      href:"ai-policy.html"
    },
    philosophy:{
      kicker:"PHILOSOPHY & HUMAN PSYCHOLOGY",
      title:"Psychology and philosophy",
      question:"Consciousness, trust in experts, and how groups make decisions with incomplete evidence.",
      label:"Browse the quotebook →",
      href:"quotes.html"
    },
    innovation:{
      kicker:"ENTREPRENEURSHIP & INNOVATION",
      title:"Scientific software startups",
      question:"Designing research tools with scientists and testing them in the lab.",
      label:"Product design and teams →",
      href:"interests.html#startups"
    }
  };
  const mapEl=document.querySelector(".constellation-map");
  const buttons=mapEl&&mapEl.querySelectorAll("[data-interest]");
  const kicker=document.getElementById("curiosity-detail-kicker");
  const title=document.getElementById("curiosity-detail-title");
  const question=document.getElementById("curiosity-detail-question");
  const link=document.getElementById("curiosity-detail-link");
  const detail=document.getElementById("curiosity-detail");
  if(!mapEl||!buttons.length||!kicker||!title||!question||!link)return;
  function select(button){
    const entry=entries[button.dataset.interest];
    if(!entry)return;
    buttons.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    mapEl.dataset.active=button.dataset.interest;
    kicker.textContent=entry.kicker;
    title.textContent=entry.title;
    question.textContent=entry.question;
    link.textContent=entry.label;
    link.href=entry.href;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof detail.animate === "function") {
      detail.animate([{opacity:.62,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});
    }
  }

  buttons.forEach(button=>button.addEventListener("click",()=>select(button)));
})();