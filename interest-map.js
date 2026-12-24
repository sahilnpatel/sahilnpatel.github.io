(function(){
  const entries={
    ai:{
      kicker:"AI & INTELLIGENT SYSTEMS",
      title:"Machines that can act in the world — Physical AI",
      question:"I’m interested in lab robots that use sensor feedback to spot a failed step and decide when to stop or ask for help.",
      label:"Robotics and autonomous labs →",
      href:"interests.html#robotics"
    },
    bio:{
      kicker:"COMPUTATIONAL BIOLOGY & MEDICINE",
      title:"Using computation to read biology — Biological AI",
      question:"I’m interested in what gene expression and microscopy images can tell us about disease, and how well a model’s predictions hold up in new samples.",
      label:"My research →",
      href:"work.html#research-title"
    },
    policy:{
      kicker:"AI SAFETY & POLICY",
      title:"AI safety and public policy",
      question:"A confident answer can change which experiment a scientist runs next. I’m interested in how to test for those errors and when to require human review.",
      label:"AI safety and policy readings →",
      href:"ai-policy.html"
    },
    philosophy:{
      kicker:"PHILOSOPHY & HUMAN PSYCHOLOGY",
      title:"Psychology and philosophy",
      question:"I’m curious about why we trust certain people or tools, what changes our minds, and how groups make decisions when the evidence is incomplete.",
      label:"Browse the quotebook →",
      href:"quotes.html"
    },
    innovation:{
      kicker:"ENTREPRENEURSHIP & INNOVATION",
      title:"Starting a scientific software company",
      question:"I’d like to bring scientists and engineers together to build tools that researchers keep using. I’d start by watching where they lose time in the lab.",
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