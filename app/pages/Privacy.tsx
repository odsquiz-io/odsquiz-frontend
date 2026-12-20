import Link from "next/link";
import type { ReactNode } from "react";
import { textLink } from "@/components/styles";
import { ADULT_AGE, APPROVAL_DAYS, GUARDIAN_AGE } from "@/lib/legal";
import { ContactEmail, LegalList, LegalPage, LegalSection } from "./legal/LegalPage";

// Someone under GUARDIAN_AGE cannot enter the contract alone (Código Civil, art. 3º), so the guardian's
// consent given on approval is the legal basis of their account.
const guardianBasis = `Para quem tem menos de ${GUARDIAN_AGE} anos, que não pode fazer esse contrato sozinho, a base é o consentimento da mãe, do pai ou responsável legal, dado na aprovação da conta (LGPD, arts. 7º, I, e 14, §1º).`;

const dataUses = [
  {
    title: "Conta",
    data: `Nome, e-mail, senha, data de nascimento, CEP, cidade e estado, além da versão dos termos que você aceitou e da data do aceite. Nas contas de quem tem menos de ${GUARDIAN_AGE} anos, guardamos também a ligação com a conta da mãe, do pai ou responsável legal e a data em que essa pessoa aprovou a conta. A senha é guardada embaralhada, em um formato que não permite descobri-la.`,
    purpose: `Criar e proteger sua conta, mostrar seu perfil, sugerir iniciativas perto de você, gerar estatísticas por cidade e registrar que você aceitou os termos. A data de nascimento serve para saber se a conta precisa da aprovação de um responsável e para conferir que quem aprova tem ${ADULT_AGE} anos ou mais.`,
    basis: `Cumprir os termos de uso, que são o contrato entre você e o ODS Quiz (LGPD, art. 7º, V). ${guardianBasis}`,
    retention: `Enquanto sua conta existir. A conta de quem tem menos de ${GUARDIAN_AGE} anos que ninguém aprovar em até ${APPROVAL_DAYS} dias depois do cadastro é apagada. A ligação com a conta do responsável e a data da aprovação são apagadas se ele desfizer o vínculo ou, depois que você fizer ${GUARDIAN_AGE} anos, no seu próximo acesso.`,
  },
  {
    title: "Respostas do quiz",
    data: "As opções que você escolhe e a pontuação calculada, sem ligação com sua conta: só com o mês do envio e a cidade e o estado da sua conta. Junto com elas ficam as respostas que você quiser dar sobre o seu perfil: município, bairro ou localidade, área urbana ou rural, faixa de idade, escolaridade, pessoas na casa, gênero e cor ou raça. Cor ou raça é um dado pessoal sensível (LGPD, art. 5º, II), respondido só por quem quiser. Sua conta não guarda seu resultado nem quando você respondeu. Algumas perguntas tratam de temas delicados, como renda, violência e discriminação; todas têm uma opção que não soma pontos, como “Não sei responder”.",
    purpose: "Mostrar seu resultado no fim do quiz, com sugestões de iniciativas do seu estado nos objetivos com a menor média de pontos, e gerar estatísticas gerais sobre as comunidades. No painel administrativo, os administradores veem essas estatísticas também separadas pelas respostas sobre o perfil. As sugestões são escolhidas no seu navegador, com a mesma lista de iniciativas do mapa: esses objetivos não são enviados nem guardados.",
    basis: "Seu consentimento, dado quando você envia o quiz (LGPD, art. 7º, I). Para cor ou raça, o consentimento é específico e dado quando você escolhe uma resposta para essa pergunta (LGPD, art. 11, I). Se não quiser enviar suas respostas, basta não enviar o quiz: o resto do site continua disponível. Como não ficam ligadas à sua conta, as respostas guardadas são dados anonimizados, que a LGPD não considera dados pessoais (art. 12).",
    retention: "Sem prazo, já anonimizadas desde o envio.",
  },
  {
    title: "Iniciativas",
    data: "Nome, tipo, área de atuação, número de pessoas atendidas, ODS principal, descrição, CEP, endereço, localização no mapa, e-mail, WhatsApp, Instagram, site, logomarca e fotos, além de quem criou a iniciativa e de quem faz parte dela.",
    purpose: "Divulgar a iniciativa no mapa e na página dela, para qualquer pessoa com conta no ODS Quiz. Quem criou a iniciativa e os membros aparecem só com o primeiro nome e o último sobrenome. O e-mail dos membros só aparece para quem criou a iniciativa.",
    basis: `Cumprir os termos de uso (LGPD, art. 7º, V). ${guardianBasis}`,
    retention: "Enquanto a iniciativa estiver cadastrada.",
  },
  {
    title: "Moderação",
    data: "Suspensões de contas e de iniciativas, com o motivo, e o registro das ações dos administradores.",
    purpose: "Manter o ODS Quiz seguro e fazer valer os termos de uso.",
    basis: "Legítimo interesse em proteger o site e quem o usa (LGPD, art. 7º, IX).",
    retention: "Enquanto a conta ou a iniciativa existir.",
  },
  {
    title: "Registros técnicos",
    data: "Data e hora dos acessos, endereço acessado, endereço IP e tipo de navegador.",
    purpose: "Manter o site funcionando, investigar erros e proteger contra ataques.",
    basis: "Legítimo interesse (LGPD, art. 7º, IX).",
    retention: "Até 30 dias.",
  },
  {
    title: "Cópias de segurança",
    data: "Uma cópia de todo o banco de dados, feita todos os dias, e um registro de cada alteração, que permite voltar o banco para qualquer momento dos últimos 7 dias.",
    purpose: "Recuperar os dados em caso de falha, erro ou ataque.",
    basis: "Legítimo interesse (LGPD, art. 7º, IX).",
    retention: "As cópias diárias são apagadas depois de cerca de um mês, e o registro de alterações, depois de 7 dias. Por isso, dados excluídos ainda podem ficar nas cópias por cerca de um mês.",
  },
  {
    title: "No seu navegador",
    data: "A sessão de login e a escolha de tema claro ou escuro, guardadas no armazenamento local do navegador. O ODS Quiz não usa cookies de publicidade nem ferramentas que acompanham o que você faz no site.",
    purpose: "Manter você conectado e lembrar o tema escolhido.",
    basis: `Cumprir os termos de uso (LGPD, art. 7º, V). ${guardianBasis}`,
    retention: "A sessão vale por 24 horas e é apagada quando você sai da conta. O tema fica guardado até você limpar os dados do navegador.",
  },
];

export default function Privacy() {
  return (
    <LegalPage
      intro="Quais dados o ODS Quiz guarda, para que usa, com quem compartilha e como você pode controlar tudo isso."
      label="Política de privacidade"
      summary={[
        "Usamos seus dados só para fazer a conta, o quiz e o mapa de iniciativas funcionarem.",
        "Não vendemos seus dados, não mostramos anúncios e não usamos seus dados para publicidade.",
        "Suas respostas do quiz não ficam ligadas à sua conta e entram só em estatísticas gerais.",
        `Quem tem menos de ${GUARDIAN_AGE} anos só usa a conta depois da aprovação da mãe, do pai ou responsável legal.`,
        "O que você cadastra em uma iniciativa, como endereço e contatos, fica visível para quem tem conta no ODS Quiz.",
        <>
          Para pedir uma cópia, a correção ou a exclusão dos seus dados, escreva
          para <ContactEmail />.
        </>,
      ]}
      title="Como o ODS Quiz cuida dos seus dados"
    >
      <LegalSection id="controller" title="Quem cuida dos seus dados">
        <p>
          O ODS Quiz é mantido por Kauan Peçanha Lira, que decide como os dados
          são usados. Na Lei Geral de Proteção de Dados (LGPD), ele é o
          controlador e também o encarregado: a pessoa que responde às suas
          dúvidas e aos seus pedidos sobre privacidade.
        </p>
        <p>
          Contato: <ContactEmail />
        </p>
      </LegalSection>

      <LegalSection id="age" title="Quem pode usar">
        <p>
          Qualquer pessoa pode usar o ODS Quiz. Quem tem menos de{" "}
          {GUARDIAN_AGE} anos também pode criar uma conta, mas ela só funciona
          depois que a mãe, o pai ou responsável legal a aprova. Essa pessoa
          precisa ter {ADULT_AGE} anos ou mais e uma conta no ODS Quiz. Se
          ninguém aprovar a conta em até {APPROVAL_DAYS} dias depois do
          cadastro, ela é apagada, porque a lei não permite guardar os dados de
          uma criança sem o consentimento do responsável (LGPD, art. 14, §3º).
        </p>
        <p>
          A aprovação é o consentimento do responsável. A LGPD o exige para
          tratar dados de crianças com menos de 12 anos (art. 14, §1º), e, como
          quem tem menos de {GUARDIAN_AGE} anos não pode aceitar os termos de
          uso sozinho (Código Civil, art. 3º), ele é a base legal de todas as
          contas abaixo dessa idade. No
          perfil, o responsável vê as contas ligadas a ele, acompanha as
          iniciativas delas e pode desfazer o vínculo a qualquer momento, o que
          revoga o consentimento (LGPD, art. 8º, §5º): a conta deixa de
          funcionar até receber uma nova aprovação.
        </p>
        <p>
          O site não tem anúncios nem bate-papo, e os dados de crianças e
          adolescentes são sempre tratados no melhor interesse deles (LGPD, art.
          14). O responsável pode exercer os direitos de quem está sob sua
          responsabilidade, descritos abaixo, escrevendo para <ContactEmail />.
        </p>
        <p>
          As regras para usar o site estão nos{" "}
          <Link href="/terms" className={textLink}>
            termos de uso
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="data" title="Quais dados guardamos e para quê">
        <p>
          Cada tipo de dado tem uma finalidade e uma base legal, que é o motivo,
          previsto na LGPD, que permite usá-lo.
        </p>
        <div className="mt-4 grid gap-8">
          {dataUses.map((use) => (
            <div
              key={use.title}
              className="border-t border-[var(--color-header-border)] pt-5"
            >
              <h3 className="text-xl font-bold">{use.title}</h3>
              <dl className="mt-3 grid gap-x-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-y-3">
                <DataRow label="O que guardamos">{use.data}</DataRow>
                <DataRow label="Para quê">{use.purpose}</DataRow>
                <DataRow label="Base legal">{use.basis}</DataRow>
                <DataRow label="Por quanto tempo">{use.retention}</DataRow>
              </dl>
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection id="sharing" title="Com quem compartilhamos">
        <p>
          Para funcionar, o ODS Quiz usa empresas que tratam os dados seguindo
          as nossas instruções:
        </p>
        <LegalList>
          <li>
            <strong>Google Cloud</strong>: guarda o banco de dados, as fotos e as
            cópias de segurança e executa os serviços do site, em servidores nos
            Estados Unidos.
          </li>
          <li>
            <strong>Cloudflare</strong>: recebe todos os acessos ao site,
            protege contra ataques e entrega as mensagens enviadas para{" "}
            <ContactEmail />.
          </li>
          <li>
            <strong>Vercel</strong>: hospeda as páginas do site.
          </li>
        </LegalList>
        <p>
          Seu navegador também se conecta diretamente a serviços públicos, que
          recebem seu endereço IP e seguem as próprias políticas de privacidade:
        </p>
        <LegalList>
          <li>
            <strong>AwesomeAPI e BrasilAPI</strong>: recebem o CEP digitado, para
            preencher a cidade, o estado e, nas iniciativas, o endereço.
          </li>
          <li>
            <strong>OpenStreetMap</strong>: fornece as imagens do mapa, recebe
            sua cidade e seu estado para mostrar primeiro as iniciativas da sua
            região e, quando a busca do CEP de uma iniciativa não traz a
            localização, recebe o endereço desse CEP para encontrá-la no mapa.
          </li>
        </LegalList>
        <p>
          Dentro do ODS Quiz, as iniciativas aparecem para todas as pessoas com
          conta, e seu primeiro nome e seu último sobrenome aparecem nas
          iniciativas que você criou ou de que faz parte e nos convites que
          você envia. Os administradores veem o nome, o e-mail, a cidade e o estado
          das contas, para moderar o site.
        </p>
        <p>
          O responsável vê, no perfil, o nome e o e-mail das contas ligadas a
          ele. Das contas que aprovou, vê também as iniciativas que criaram, as
          de que participam e os convites que esperam resposta, sem poder agir
          por elas. Quem tem menos de {GUARDIAN_AGE} anos vê, no perfil, o nome
          e o e-mail do responsável que aprovou a conta.
        </p>
        <p>
          Só entregamos dados a autoridades quando a lei ou uma ordem judicial
          exigir. Não vendemos nem alugamos seus dados.
        </p>
      </LegalSection>

      <LegalSection id="transfer" title="Dados fora do Brasil">
        <p>
          Seus dados ficam guardados nos Estados Unidos, em servidores do Google
          Cloud, e passam pelos servidores da Cloudflare e da Vercel, que ficam
          em vários países. O contrato com o Google Cloud inclui as
          cláusulas-padrão aprovadas pela Autoridade Nacional de Proteção de
          Dados (ANPD) para esse tipo de transferência.
        </p>
      </LegalSection>

      <LegalSection id="security" title="Como protegemos seus dados">
        <LegalList>
          <li>Todas as conexões com o site são criptografadas.</li>
          <li>
            As senhas são guardadas embaralhadas, em um formato que não permite
            descobri-las.
          </li>
          <li>
            Só os serviços do ODS Quiz e o responsável pelo site têm acesso ao
            banco de dados.
          </li>
          <li>Os registros técnicos não guardam senhas nem respostas do quiz.</li>
        </LegalList>
        <p>
          Se acontecer um incidente de segurança que possa causar risco ou dano
          relevante a você, avisaremos você e a ANPD.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="Seus direitos">
        <p>A LGPD garante a você o direito de:</p>
        <LegalList>
          <li>saber se tratamos seus dados e ter acesso a eles;</li>
          <li>corrigir dados incompletos, errados ou desatualizados;</li>
          <li>
            pedir a anonimização, o bloqueio ou a exclusão de dados
            desnecessários, excessivos ou tratados em desacordo com a lei;
          </li>
          <li>
            receber seus dados em um formato que permita levá-los para outro
            serviço;
          </li>
          <li>retirar seu consentimento;</li>
          <li>saber com quem compartilhamos seus dados;</li>
          <li>se opor a um tratamento que descumpra a lei;</li>
          <li>reclamar à ANPD.</li>
        </LegalList>
        <p>
          As respostas do quiz não ficam ligadas à sua conta, por isso não
          conseguimos encontrá-las depois do envio para entregar uma cópia ou
          excluí-las.
        </p>
        <p>
          Você pode corrigir nome, CEP, cidade e estado no seu perfil.
          Para os outros pedidos, como uma cópia dos seus dados ou a exclusão da
          conta, escreva para <ContactEmail /> usando o e-mail da sua conta.
          Respondemos em até 15 dias, sem custo.
        </p>
        <p>
          Se não ficar satisfeito com a resposta, você pode reclamar à ANPD em{" "}
          <a
            href="https://www.gov.br/anpd/pt-br"
            target="_blank"
            rel="noreferrer"
            className={textLink}
          >
            gov.br/anpd
            <span className="sr-only"> (abre em nova guia)</span>
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Mudanças nesta política">
        <p>
          Quando esta política mudar, a nova versão será publicada nesta página,
          com a data em que passa a valer. Mudanças importantes também serão
          avisadas no site.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

function DataRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <>
      <dt className="mt-3 text-sm font-bold text-[var(--color-muted)] sm:mt-0 sm:pt-0.5">
        {label}
      </dt>
      <dd>{children}</dd>
    </>
  );
}
