// The client service agreement shown on /agreement.
// When you change the terms, also change `version`: every signed agreement keeps the version it was signed under.

// The people who make up the "Service Provider", per version of the terms. A signed agreement is
// always shown with the names of the version it was signed under.
const providersByVersion: Record<string, string[]> = {
  "2026-11": ["Jaider Feliciana"],
  "2026-12": ["Jaider Feliciana", "Shekainah Creighton"],
  "2026-12-17": ["Jaider Feliciana", "Shekainah Creighton"],
};

// Section texts that changed between versions, so an agreement signed earlier is always shown with
// the exact wording the client signed. Keyed by section title, then by the versions using that text.
const OLD_REFUNDS =
  "Cancellations must be submitted in writing. Charges for completed work and approved expenses may apply. Eligible refunds will be handled according to applicable law and the agreed service terms.";
const earlierTexts: Record<string, Record<string, string>> = {
  "Cancellations & Refunds": { "2026-11": OLD_REFUNDS, "2026-12": OLD_REFUNDS },
};

export const providersFor = (version: string) => providersByVersion[version] ?? providersByVersion[agreement.version];

export function introFor(version: string) {
  const names = providersFor(version);
  return names.length === 1
    ? `This agreement establishes the terms between ${names[0]} ("Service Provider") and the client ("Client") for the requested services.`
    : `This agreement establishes the terms between ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}, business partners (together the "Service Provider"), and the client ("Client") for the requested services.`;
}

export const agreement = {
  version: "2026-12-17",
  title: "Client Service Agreement",
  sections: [
    {
      title: "Services",
      text: "The Service Provider agrees to deliver the services selected and approved by the Client, including website development, social media marketing, Meta & Google Ads, branding, SEO and AI automation.",
    },
    {
      title: "Payment",
      bullets: [
        "A 50% deposit is required before starting projects, unless otherwise agreed.",
        "The remaining balance is due before final delivery or launch.",
        "Monthly services must be paid in advance.",
        "Additional services and third-party expenses may incur extra charges with client approval.",
      ],
    },
    {
      title: "Revisions & Approval",
      text: "The Client receives the revisions included in their selected package. Additional changes or requests outside the original project scope may require additional payment.",
    },
    {
      title: "Cancellations & Refunds",
      text: "Cancellations must be submitted in writing. If a project is cancelled before it is completed, charges for the work already done and approved expenses apply. Once a project has been completed and delivered to the Client, no refunds will be given under any circumstances.",
    },
    {
      title: "Ownership",
      text: "Upon full payment, the Client receives the agreed rights to the final deliverables. Third-party software, plugins, fonts and licensed materials remain subject to their respective licenses.",
    },
    {
      title: "Results & Guarantees",
      text: "The Service Provider provides professional digital services but does not guarantee specific sales, website traffic, advertising results, Google rankings or business growth.",
    },
    {
      title: "Client Responsibilities",
      text: "The Client agrees to provide accurate information, necessary materials, timely feedback and payments. The Client must have permission to use all materials supplied.",
    },
    {
      title: "Privacy & Confidentiality",
      text: "Both parties agree to protect confidential information and handle personal data responsibly in accordance with applicable laws.",
    },
    {
      title: "Agreement",
      text: "By signing below, the Client confirms that they have read, understood and accepted these terms and the approved project quotation.",
    },
  ] as { title: string; text?: string; bullets?: string[] }[],
  law: "This agreement is subject to applicable laws of Aruba and any mandatory legal protections.",
  tagline: "Your Success Is Online.",
};

// The terms exactly as they read in a given version.
export function sectionsFor(version: string) {
  return agreement.sections.map((s) => {
    const earlier = earlierTexts[s.title]?.[version];
    return earlier ? { ...s, text: earlier } : s;
  });
}
