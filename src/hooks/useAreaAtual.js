import { useEffect, useState } from "react";

// Qual área está passando pelo meio da tela, para marcar no menu
export default function useAreaAtual(ids) {
  const [atual, setAtual] = useState(ids[0]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (vistas) => vistas.forEach((v) => v.isIntersecting && setAtual(v.target.id)),
      { rootMargin: "-45% 0px -54% 0px" }
    );
    ids.forEach((id) => io.observe(document.getElementById(id)));
    return () => io.disconnect();
  }, [ids]);

  return atual;
}
