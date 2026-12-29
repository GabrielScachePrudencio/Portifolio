import React from "react";

const SKILLS = [
  ["Back-end", "Java, Spring Boot, C#, .NET, ASP.NET, MySQL"],
  ["Front-end", "React, Angular, JavaScript, HTML, CSS"],
  ["Dados e IA", "Python, aprendizado de máquina, Orange"],
  ["Desktop e mobile", "WPF, Kotlin, Jetpack Compose"],
  ["Infraestrutura", "Docker, fundamentos de AWS, redes"],
];

export default function Skills() {
  return (
    <section id="skills" className="view so">
      <div className="in">
        <h2>Com o que eu trabalho</h2>
        {SKILLS.map(([area, lista]) => (
          <div key={area} className="sk">
            <h3>{area}</h3>
            <p>{lista}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
