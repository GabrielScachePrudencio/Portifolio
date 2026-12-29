import { useEffect, useState } from "react";

// Largura atual de um elemento, para desenhar gráficos no tamanho certo
export default function useLargura(ref) {
  const [largura, setLargura] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(() => setLargura(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return largura;
}
