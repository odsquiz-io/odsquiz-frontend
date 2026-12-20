import { NewTabLink } from "@/components/NewTabLink";

export function PrivacyNotice() {
  return (
    <section
      aria-labelledby="quiz-privacy-title"
      className="max-w-4xl text-sm text-[var(--color-muted)]"
    >
      <h2 id="quiz-privacy-title" className="font-bold text-[var(--color-app-foreground)]">
        Como usamos suas respostas
      </h2>
      <ul className="mt-2 grid list-disc gap-1 pl-5">
        <li>
          Elas não ficam ligadas à sua conta. Junto com elas guardamos o mês do
          envio e a cidade e o estado da sua conta.
        </li>
        <li>
          Também guardamos, sem ligação com a conta, o que você escolher contar
          na Parte 1: município, bairro, área, faixa de idade, escolaridade,
          pessoas na casa, gênero e cor ou raça, que é um dado sensível. Essas
          respostas são usadas apenas em conjunto.
        </li>
        <li>Servem para estatísticas gerais sobre as comunidades.</li>
        <li>
          Enquanto você responde, o que você marca fica só nesta aba do
          navegador, para não se perder se a página recarregar. É apagado ao
          enviar ou ao fechar a aba.
        </li>
        <li>Seu resultado aparece no fim e não fica salvo no seu perfil.</li>
        <li>
          No fim, sugerimos iniciativas do seu estado nos objetivos com a menor
          média de pontos. A escolha é feita no seu navegador, e esses objetivos
          não são enviados nem guardados.
        </li>
        <li>
          Todas as perguntas são opcionais. As da Parte 2 têm uma opção que não
          soma pontos, como “Não sei ou prefiro não responder”.
        </li>
      </ul>
      <p className="mt-2">
        Veja os detalhes na{" "}
        <NewTabLink href="/privacy">política de privacidade</NewTabLink>.
      </p>
    </section>
  );
}
