(function(){
  const entries={
    ai:{
      kicker:"AI & INTELLIGENT SYSTEMS",
      title:"Machines that can act in the world — Physical AI",
      items:["Self-driving labs","Sensor feedback and robot control","Error detection and recovery"],
      label:"Robotics and autonomous labs →",
      href:"interests.html#robotics"
    },
    bio:{
      kicker:"COMPUTATIONAL BIOLOGY & MEDICINE",
      title:"Using computation to read biology — Biological AI",
      items:["Gene expression analysis","AI-assisted drug discovery","Patient digital twins"],
      label:"My research →",
      href:"work.html#research-title"
    },
    policy:{
      kicker:"AI SAFETY & POLICY",
      title:"AI safety and public policy",
      items:["AI safety standards in healthcare","Human review of AI decisions","Model interpretability"],
      label:"AI safety and policy readings →",
      href:"ai-policy.html"
    },
    philosophy:{
      kicker:"PHILOSOPHY & HUMAN PSYCHOLOGY",
      title:"Psychology and philosophy",
      items:["Intelligence and consciousness","Trust in experts","Group decision-making under uncertainty"],
      label:"Browse the quotebook →",
      href:"quotes.html"
    },
    innovation:{
      kicker:"ENTREPRENEURSHIP & INNOVATION",
      title:"Entrepreneurship in scientific software",
      items:["Researcher interviews","Lab software prototypes","Product testing with scientists"],
      label:"Product design and teams →",
      href:"interests.html#startups"
    }
  };
  // Listen once so topics are ready on arrival from any other page.
  document.addEventListener("click", event => {
    const button=event.target.closest(".constellation-node[data-interest]");
    if (!button) return;
    const mapEl=button.closest(".constellation-map");
    const buttons=mapEl&&mapEl.querySelectorAll("[data-interest]");
    const kicker=document.getElementById("curiosity-detail-kicker");
    const title=document.getElementById("curiosity-detail-title");
    const list=document.getElementById("curiosity-detail-list");
    const link=document.getElementById("curiosity-detail-link");
    const detail=document.getElementById("curiosity-detail");
    if(!mapEl||!buttons.length||!kicker||!title||!list||!link)return;
    const entry=entries[button.dataset.interest];
    if(!entry)return;
    buttons.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    mapEl.dataset.active=button.dataset.interest;
    kicker.textContent=entry.kicker;
    title.textContent=entry.title;
    list.replaceChildren(...entry.items.map(item=>{
      const li=document.createElement("li");
      li.textContent=item;
      return li;
    }));
    link.textContent=entry.label;
    link.href=entry.href;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof detail.animate === "function") {
      detail.animate([{opacity:.62,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});
    }
  });
})();
