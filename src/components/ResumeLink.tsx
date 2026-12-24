import type { Contact } from "./ContactActions";
import { ActionLink } from "./ActionLink";

/** The resume, downloaded under a name a recruiter can file: whose it is, and what. */
export function ResumeLink({ resume, name, label, isLead }: { resume: Contact["resume"]; name: string; label: string; isLead?: boolean }) {
  return (
    <ActionLink href={resume.href} download={`${name} - ${label}.pdf`} isLead={isLead}>
      <span aria-hidden="true">↓ </span>
      {label}
    </ActionLink>
  );
}
