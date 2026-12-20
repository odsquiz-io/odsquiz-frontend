import { focusRing } from "@/components/styles";

const contacts = [
  { text: "CRAS do seu município" },
  { text: "Ligue", phone: "180", detail: "(atendimento à mulher)" },
  { text: "Disque", phone: "100", detail: "(direitos humanos)" },
  { text: "Defesa Civil", phone: "199" },
  { text: "Polícia", phone: "190" },
];

export function SupportLine({ className = "" }: { className?: string }) {
  return (
    <aside
      aria-label="Onde buscar apoio"
      className={`rounded-lg border-2 border-dashed border-[var(--color-header-border)] p-5 sm:p-6 ${className}`}
    >
      <p className="font-bold">Se precisar de apoio:</p>
      <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[var(--color-muted)]">
        {contacts.map((contact, index) => (
          <li key={contact.text}>
            {index > 0 ? <span aria-hidden="true">· </span> : null}
            {contact.text}
            {contact.phone ? (
              <>
                {" "}
                <a
                  href={`tel:${contact.phone}`}
                  className={`font-bold text-[var(--color-app-foreground)] underline underline-offset-4 ${focusRing}`}
                >
                  {contact.phone}
                </a>
              </>
            ) : null}
            {contact.detail ? ` ${contact.detail}` : null}
            {index === contacts.length - 1 ? "." : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}
