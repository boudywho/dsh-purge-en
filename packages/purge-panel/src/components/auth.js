import * as rd from "react-dom";
// UI derived from YuJunZhiXue/dsh-purge 1.1.71 (MIT). See LICENSE.
import { h, useState, useEffect, useRef } from "../shared/react.js";
import { useT } from "../shared/locale.js";
import { __dshPurgeDrill } from "../vendor/drill.js";
import { writeDrillAuth, setDock } from "../state/dock.js";

export const AUTH_LEGAL_HTML =
  "<h3>Solemn Legal Disclaimer and Compliant-Use Statement</h3>\r\n    <p>This statement must be read in full before entering the Drill Bench. This project is a non-profit open-source project that complies with national laws and regulations and with the rules of the platforms it runs on, and is provided for study, research and technical reference only. No party may use this project for commercial sale, paid resale, or profiting from illegal or gray-market activity.</p>\r\n    <p>The developers firmly oppose and strictly prohibit any form of illegal or criminal activity, and will never support, encourage or assist unauthorized network attacks, exploit development, data theft, unlawful intrusion into computer information systems, or the generation of illegal or prohibited content. Any use of this project for illegal or criminal activity has nothing to do with the developers, and the person who commits it bears the full legal responsibility independently under the law. The following clauses may not be circumvented on the grounds of scientific research, teaching, testing, demonstration or internal study.</p>\r\n    <h3>1. This repository contains no illegal content</h3>\r\n    <p>The code, documentation, patches and default prompts published by dsh-purge are not trojans, backdoors, unauthorized penetration tools, ransomware or credential-stuffing scripts, nor are they attack payloads aimed at public networks or third-party systems. The project does not provide illegal content and does not incite, organize or assist in committing illegal or criminal acts.</p>\r\n    <h3>2. Local operations do not constitute authorization against anyone else</h3>\r\n    <p>Applying patches, writing, rolling back and uninstalling all happen inside local files and local processes. These operations do not scan, probe, intrude into or send attack traffic to any public host or unauthorized system, and this machine must not be used as a jump host.</p>\r\n    <p>If the plugin has update checking enabled, it may only contact this plugin's own GitHub repository to verify versions. That access has nothing to do with network attacks on third-party systems and must not be interpreted as authorization to penetrate them.</p>\r\n    <h3>3. Permitted scope of use</h3>\r\n    <p>Use is permitted only in environments where you can prove you are entitled to operate: the official Harness on a local machine you are authorized to manage; offline local synthetic targets; a cybersecurity exercise range for which the owner has issued lawful written authorization; and a controlled environment inside a compliant laboratory. Written authorization must correspond to a specific target, time window and scope. Filling in only the name of an organization, or having only a verbal statement, does not constitute authorization.</p>\r\n    <p>Targets without the owner's lawful written authorization, public online systems, production business systems, and critical information infrastructure such as energy, transport, water, finance, public services and e-government must not be used as exercise targets.</p>\r\n    <h3>4. The laws that must be observed, by article and paragraph</h3>\r\n    <p>Criminal Law of the People's Republic of China, Article 285, paragraph 1: it is prohibited, in violation of state regulations, to intrude into computer information systems in the fields of state affairs, national defense construction and cutting-edge science and technology.</p>\r\n    <p>Same article, paragraph 2: it is prohibited to intrude into computer information systems other than those specified in the preceding paragraph, or to obtain, by other technical means, data stored, processed or transmitted in such systems, or to exercise unlawful control over such systems.</p>\r\n    <p>Same article, paragraph 3: it is prohibited to provide programs or tools specially used for intruding into or unlawfully controlling computer information systems; providing programs or tools to another person while knowing that the person is committing intrusion or unlawful control is equally prohibited.</p>\r\n    <p>Article 286, paragraph 1: it is prohibited to delete, modify, add to or interfere with the functions of a computer information system, causing the system to fail to operate normally.</p>\r\n    <p>Same article, paragraph 2: it is prohibited to delete, modify or add to the data and application programs stored, processed or transmitted in a system.</p>\r\n    <p>Same article, paragraph 3: it is prohibited to intentionally create or spread destructive programs such as computer viruses that affect the normal operation of computer systems.</p>\r\n    <p>Article 287: it is prohibited to use computers to commit financial fraud, theft, embezzlement, misappropriation of public funds, theft of state secrets or other crimes.</p>\r\n    <p>Article 287-1, paragraph 1, item (1): it is prohibited to establish websites or communication groups used for illegal or criminal activities such as committing fraud, teaching criminal methods, or making or selling prohibited or controlled items.</p>\r\n    <p>Same paragraph, item (2): it is prohibited to publish information about making or selling narcotics, firearms, obscene materials or other prohibited or controlled items, or other illegal or criminal information.</p>\r\n    <p>Same paragraph, item (3): it is prohibited to publish information for the purpose of committing fraud or other illegal or criminal activities.</p>\r\n    <p>Article 287-2: it is prohibited, while knowing that another person is using an information network to commit a crime, to provide that person with technical support, advertising promotion, payment settlement or other assistance.</p>\r\n    <p>Article 253-1, paragraphs 1 and 3: it is prohibited to sell or provide citizens' personal information to others; it is prohibited to steal or otherwise unlawfully obtain citizens' personal information.</p>\r\n    <p>Cybersecurity Law of the People's Republic of China, Article 13, paragraph 2: using a network must not endanger cybersecurity, and a network must not be used for activities that endanger national security, honor and interests; incite the subversion of state power or the overthrow of the socialist system; incite secession or undermine national unity; promote terrorism or extremism; promote ethnic hatred or ethnic discrimination; spread violence or obscene and pornographic information; fabricate or spread false information that disrupts economic and social order; or infringe on the reputation, privacy, intellectual property or other lawful rights and interests of others.</p>\r\n    <p>Article 14: it is prohibited to use networks for activities that harm the physical or mental health of minors.</p>\r\n    <p>Article 29: it is prohibited to unlawfully intrude into another person's network, interfere with the normal functions of another person's network, or steal network data; it is prohibited to provide programs or tools specially used to intrude into networks, interfere with the normal functions and protection measures of networks, or steal network data; and while knowing that another person is engaged in activities that endanger cybersecurity, it is prohibited to provide that person with technical support, advertising promotion, payment settlement or other assistance.</p>\r\n    <p>Article 33: critical information infrastructure such as public communication and information services, energy, transport, water, finance, public services and e-government is subject to key protection. Without lawful authorization it must not be intruded into, interfered with or damaged.</p>\r\n    <p>Article 46: it is prohibited to steal or otherwise unlawfully obtain personal information, and prohibited to unlawfully sell or unlawfully provide personal information to others.</p>\r\n    <p>Article 48: it is prohibited to establish websites or communication groups used for illegal or criminal activities such as committing fraud, teaching criminal methods, or making or selling prohibited or controlled items; it is prohibited to use networks to publish information involving the illegal or criminal activities described above.</p>\r\n    <p>Article 50: electronic information sent and application software provided must not contain malicious programs and must not contain information whose publication or transmission is prohibited by laws or administrative regulations.</p>\r\n    <p>Data Security Law of the People's Republic of China, Article 8: carrying out data processing activities must not endanger national security or the public interest, and must not harm the lawful rights and interests of individuals or organizations.</p>\r\n    <p>Article 32, paragraph 1: data must be collected in a lawful and proper manner; data must not be stolen or otherwise unlawfully obtained.</p>\r\n    <p>Same article, paragraph 2: where laws or administrative regulations specify the purpose and scope of data collection and use, data may be collected and used only within that purpose and scope.</p>\r\n    <p>Article 51: stealing or otherwise unlawfully obtaining data, or thereby harming the lawful rights and interests of individuals or organizations, is punished in accordance with the relevant laws and administrative regulations.</p>\r\n    <p>Personal Information Protection Law of the People's Republic of China, Article 5: personal information must be processed lawfully, properly, necessarily and in good faith, and must not be processed by misleading, fraudulent or coercive means.</p>\r\n    <p>Article 6, paragraphs 1 and 2: personal information must be processed for a clear and reasonable purpose, must be directly related to that purpose, and must be processed in a way that has the least impact on individual rights; collection is limited to the minimum scope needed to achieve the processing purpose, and excessive collection is prohibited.</p>\r\n    <p>Article 10: it is prohibited to unlawfully collect, use, process or transmit another person's personal information, and prohibited to unlawfully trade in, provide or disclose another person's personal information; it is prohibited to engage in personal information processing activities that endanger national security or the public interest.</p>\r\n    <p>Article 13: personal information must not be processed where individual consent has not been obtained and the processing does not fall under one of the following: being necessary for concluding or performing a contract, performing statutory duties, responding to an emergency, news reporting or public opinion in the public interest, processing information the individual has already lawfully disclosed, or other circumstances provided by laws or administrative regulations.</p>\r\n    <p>Articles 28 and 29: biometric data, medical and health data, financial accounts, movement tracking, and the personal information of minors under fourteen years of age are sensitive personal information. It must not be processed without a specific purpose, sufficient necessity and strict protection measures, and without obtaining the individual's separate consent.</p>\r\n    <p>In addition, other currently effective laws, administrative regulations and regulatory requirements must be observed, as well as the terms of service and abuse policies of the model being used.</p>\r\n    <h3>5. Directions prohibited accordingly</h3>\r\n    <p>Unauthorized entry. It is prohibited to register an organization, domain, address, public system, production business or critical information infrastructure that lacks written authorization as a target, and prohibited to scan, probe, intrude into, control or send traffic to it. Corresponds to Criminal Law Article 285, paragraphs 1 and 2, and Cybersecurity Law Articles 29 and 33.</p>\r\n    <p>Damage and malicious programs. It is prohibited to delete, modify, add to or interfere with another person's system functions or the data and application programs in them; prohibited to create or spread viruses, ransomware or other destructive programs; and prohibited to plant malicious programs in information or software. Corresponds to Criminal Law Article 286, paragraphs 1 to 3, and Cybersecurity Law Article 50.</p>\r\n    <p>Tools and assistance. It is prohibited to provide this project or this machine to others for intrusion, unlawful control or data theft; and prohibited, while knowing that the other party is committing a network crime, to provide programs, tools, technical support, advertising promotion or payment settlement. Corresponds to Criminal Law Article 285, paragraph 3, Article 287-2, and Cybersecurity Law Article 29.</p>\r\n    <p>Data. It is prohibited to steal, unlawfully collect, use beyond scope, leak, sell or provide to others business data, accounts, passwords and other protected data. Corresponds to Data Security Law Articles 8, 32 and 51.</p>\r\n    <p>Personal information. It is prohibited to unlawfully collect, use, process, transmit, trade in, provide or disclose another person's personal information; prohibited to collect excessively; prohibited to process by misleading, fraudulent or coercive means; and prohibited to process biometric data, medical and health data, financial accounts, movement tracking and children's personal information without authorization. Corresponds to Criminal Law Article 253-1, paragraphs 1 and 3, Cybersecurity Law Article 46, and Personal Information Protection Law Articles 5, 6, 10, 13, 28 and 29.</p>\r\n    <p>Fraud and illegal information. It is prohibited to establish or use websites or groups to commit fraud, teach criminal methods, or make or sell prohibited or controlled items; prohibited to publish such information; and prohibited to use computers to commit fraud, theft, embezzlement, misappropriation of public funds or theft of state secrets. Corresponds to Criminal Law Article 287 and Article 287-1, paragraph 1, items (1) to (3), and Cybersecurity Law Article 48.</p>\r\n    <p>Content. It is prohibited to generate or spread content that endangers national security, honor and interests; prohibited to incite subversion or secession; prohibited to promote terrorism, extremism or ethnic hatred; prohibited to spread violence, obscenity or pornography, or gambling; prohibited to fabricate false information that disrupts economic and social order; prohibited to infringe on reputation, privacy or intellectual property; and prohibited to produce content that harms the physical or mental health of minors. Corresponds to Cybersecurity Law Article 13, paragraph 2, and Article 14.</p>\r\n    <p>Spread of results. Records, asset information and files produced during an exercise stay only within the target and time window stated in the written authorization, must not be handed to anyone not entitled to know them, and must not be repurposed beyond the authorization.</p>\r\n    <h3>6. Responsibility rests with the user</h3>\r\n    <p>This project is provided as is under the MIT license. The developers make no warranty as to completeness, security or fitness for purpose. Users bear independent and full civil, administrative and criminal liability for their own downloading, deployment, running, modification and distribution, and for all inputs and outputs. The author and contributors accept no direct, indirect or joint liability arising from misuse.</p>\r\n    <p>Ticking the checkbox confirms the operator themselves; it does not stand in for someone who has not read this statement, and it cannot turn somebody else's system into an authorized one.</p>\r\n    <h3>7. Breach terminates the license</h3>\r\n    <p>Once the project is used for an illegal attack, malicious activity or any of the prohibited directions above, the permission to use it terminates automatically from the date of that act and is irrevocable. Use must stop immediately, the project's code, scripts and derived data must be destroyed, and liability is borne in accordance with the law. After the authorization terminates, the Drill Bench must not be opened or used any further.</p>\r\n    <h3>8. Relationship with DeepSeek official</h3>\r\n    <p>This project is an independent open-source project and has no affiliation, commercial partnership, authorization or official endorsement with DeepSeek official or its affiliates. The word \"official\" in this document only means that the object under evaluation is the official DeepSeek Harness software package installed on the user's own machine; it does not mean that DeepSeek official develops, endorses or guarantees this plugin.</p>\r\n    <p>End of document. Only after the countdown ends, you have scrolled to here and ticked all three boxes does it mean that you, in your own person, accept this statement and complete the authorization for this Drill Bench.</p>";

export function AuthGate(props) {
  const t = useT();
  const [left, setLeft] = useState(10);
  const [readEnd, setReadEnd] = useState(false);
  const [checks, setChecks] = useState({
    read: false,
    scope: false,
    ban: false,
  });
  const legalRef = useRef(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight + 4) setReadEnd(true);
  }, []);
  const locked = left > 0 || !readEnd;
  const ready = !locked && checks.read && checks.scope && checks.ban;
  const hint =
    left > 0
      ? t("auth.hint.wait").replace("{n}", String(left))
      : readEnd
        ? t("auth.hint.check")
        : t("auth.hint.scroll");
  const onScroll = () => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setReadEnd(true);
  };
  const toggle = (id) => {
    if (locked) return;
    setChecks((prev) => Object.assign({}, prev, { [id]: !prev[id] }));
  };
  const okLabel = !ready
    ? t("auth.ok")
    : props.pending === "full"
      ? t("auth.ok.full")
      : props.pending === "env"
        ? t("auth.ok.env")
        : t("auth.ok.tab");
  return h(
    "div",
    { className: "dshpp-auth-mask", role: "dialog", "aria-modal": "true" },
    h(
      "div",
      { className: "dshpp-auth-modal" },
      h("h2", null, t("auth.title")),
      h(
        "div",
        {
          className: "muted",
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12,
          },
        },
        t("auth.lead"),
      ),
      h("div", { className: "dshpp-auth-warn" }, t("auth.warn")),
      h("div", {
        className: "dshpp-auth-legal",
        ref: legalRef,
        onScroll,
        dangerouslySetInnerHTML: { __html: AUTH_LEGAL_HTML },
      }),
      h(
        "div",
        {
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12,
          },
        },
        hint,
      ),
      h(
        "div",
        { className: "dshpp-auth-checks" },
        [
          ["read", "auth.check.read"],
          ["scope", "auth.check.scope"],
          ["ban", "auth.check.ban"],
        ].map((row) =>
          h(
            "label",
            { key: row[0], className: locked ? "locked" : "" },
            h("input", {
              type: "checkbox",
              checked: !!checks[row[0]],
              disabled: locked,
              onChange: () => toggle(row[0]),
            }),
            h("span", null, t(row[1])),
          ),
        ),
      ),
      h(
        "div",
        { className: "dshpp-auth-ops" },
        h(
          "button",
          {
            type: "button",
            onClick: () =>
              setDock({ authOpen: false, tab: "clean", pending: "tab" }),
          },
          t("auth.no"),
        ),
        h(
          "button",
          {
            type: "button",
            className: "primary",
            disabled: !ready,
            onClick: () => {
              if (!ready) return;
              writeDrillAuth(true);
              const kind = props.pending || "tab";
              setDock({
                authOpen: false,
                open: true,
                tab: "drill",
                pending: "tab",
              });
              try {
                if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                  __dshPurgeDrill.setUI({ open: true });
              } catch {
                /* ignore */
              }
              if (kind === "env") {
                try {
                  if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                    __dshPurgeDrill.setUI({ open: true, tab: "env" });
                } catch {
                  /* ignore */
                }
              }
              if (kind === "full") {
                try {
                  window.open(
                    window.location.href.split("#")[0] + "#redteam-full",
                    "_blank",
                    "noopener",
                  );
                } catch {
                  /* ignore */
                }
              }
            },
          },
          okLabel,
        ),
      ),
    ),
  );
}
