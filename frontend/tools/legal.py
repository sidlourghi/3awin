# Single source for public legal drafts (ar/fr/en). Run: python tools/legal.py
# Writes frontend/src/content/legal.json and English markdown drafts in docs/legal/.
# DRAFTS ONLY. They make no compliance claim and require review by qualified Algerian legal counsel.
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
D = {}
def doc(slug, title, secs):  # title: (en,fr,ar); secs: list of ((en,fr,ar),(en,fr,ar))
    D[slug] = {"title": title, "secs": secs}

doc("privacy", ("Privacy Policy", "Politique de confidentialité", "سياسة الخصوصية"), [
 (("Who is responsible", "Responsable du traitement", "الجهة المسؤولة"),
  ("The controller is [LEGAL_ENTITY_NAME], [REGISTERED_ADDRESS]. Data protection contact: [DATA_PROTECTION_CONTACT]. The legal entity is not yet registered; these details are placeholders.",
   "Le responsable du traitement est [LEGAL_ENTITY_NAME], [REGISTERED_ADDRESS]. Contact protection des données : [DATA_PROTECTION_CONTACT]. L'entité juridique n'est pas encore enregistrée ; ces informations sont des espaces réservés.",
   "الجهة المسؤولة هي [LEGAL_ENTITY_NAME]، [REGISTERED_ADDRESS]. جهة الاتصال لحماية البيانات: [DATA_PROTECTION_CONTACT]. لم يتم تسجيل الكيان القانوني بعد وهذه البيانات عناصر نائبة.")),
 (("Data we collect", "Données collectées", "البيانات التي نجمعها"),
  ("Account data (email, name, language), campaign content, evidence you upload (which may include identity or medical documents), simulated contribution records, consent records and audit logs of staff actions. We do not collect real payment card or bank details: payments are a sandbox simulation.",
   "Données de compte (e-mail, nom, langue), contenu des campagnes, justificatifs téléversés (pouvant inclure des pièces d'identité ou médicales), enregistrements de contributions simulées, consentements et journaux d'audit des actions du personnel. Nous ne collectons aucune donnée de carte ou de compte bancaire réel : les paiements sont une simulation.",
   "بيانات الحساب (البريد والاسم واللغة) ومحتوى الحملات والإثباتات التي ترفعها (وقد تتضمن وثائق هوية أو طبية) وسجلات المساهمات التجريبية وسجلات الموافقة وسجلات تدقيق إجراءات الفريق. لا نجمع بيانات بطاقات أو حسابات بنكية حقيقية: المدفوعات محاكاة.")),
 (("Why we use it", "Finalités", "أغراض الاستخدام"),
  ("To run your account, verify campaigns before publication, prevent fraud and abuse, keep a security audit trail, and respond to your requests. Marketing messages are optional and separate; they are never required to register. Legal bases are to be confirmed by counsel.",
   "Gérer votre compte, vérifier les campagnes avant publication, prévenir la fraude et les abus, tenir un journal d'audit de sécurité et répondre à vos demandes. Les messages marketing sont facultatifs et distincts ; ils ne sont jamais exigés pour s'inscrire. Les bases légales restent à confirmer par un conseil.",
   "لإدارة حسابك والتحقق من الحملات قبل نشرها ومنع الاحتيال وإساءة الاستخدام وحفظ سجل تدقيق أمني والرد على طلباتك. الرسائل التسويقية اختيارية ومنفصلة ولا تُشترط للتسجيل. تُؤكَّد الأسس القانونية من مستشار قانوني.")),
 (("Sensitive documents", "Documents sensibles", "المستندات الحساسة"),
  ("Identity and medical evidence is requested only so a moderator can verify a campaign. It is stored privately, never shown publicly, visible only to you and moderators, and every staff access is logged. Retention periods are pending legal review.",
   "Les pièces d'identité et médicales sont demandées uniquement pour permettre la vérification. Elles sont stockées en privé, jamais publiques, visibles seulement par vous et les modérateurs, et chaque accès est journalisé. Les durées de conservation sont en attente de validation juridique.",
   "تُطلب الوثائق الهوية والطبية فقط ليتمكن المشرف من التحقق. تُخزَّن بسرية ولا تُعرض علنًا ولا يراها إلا أنت والمشرفون، ويُسجَّل كل وصول. مدد الاحتفاظ بانتظار المراجعة القانونية.")),
 (("Sharing and transfers", "Partage et transferts", "المشاركة والنقل"),
  ("We do not sell personal data and do not expose contributor identities publicly. Hosting, email and other providers will be listed here before launch. Whether hosting or transfers outside Algeria are permitted must be confirmed by counsel.",
   "Nous ne vendons pas les données personnelles et n'exposons pas l'identité des contributeurs. Les prestataires (hébergement, e-mail, etc.) seront listés avant le lancement. La licéité d'un hébergement ou de transferts hors d'Algérie doit être confirmée par un conseil.",
   "لا نبيع البيانات الشخصية ولا نعرض هوية المساهمين علنًا. ستُدرج الجهات المزوّدة (الاستضافة والبريد وغيرها) قبل الإطلاق. يجب أن يؤكد مستشار قانوني مدى جواز الاستضافة أو النقل خارج الجزائر.")),
 (("Your rights", "Vos droits", "حقوقك"),
  ("You can request access to a copy of your data, correction, or deletion from Privacy settings. Some records (for example audit logs) may need to be kept. You may also complain to the competent authority. Exact rights and procedures under Algerian law are to be confirmed by counsel.",
   "Vous pouvez demander l'accès à une copie de vos données, leur rectification ou leur suppression depuis les paramètres de confidentialité. Certaines données (p. ex. journaux d'audit) peuvent devoir être conservées. Vous pouvez aussi saisir l'autorité compétente. Les droits et procédures exacts en droit algérien restent à confirmer.",
   "يمكنك طلب نسخة من بياناتك أو تصحيحها أو حذفها من إعدادات الخصوصية. قد يلزم الاحتفاظ ببعض السجلات (مثل سجلات التدقيق). ويمكنك الشكوى لدى الجهة المختصة. تُؤكَّد الحقوق والإجراءات وفق القانون الجزائري من مستشار قانوني.")),
])
doc("terms", ("Terms & Conditions", "Conditions générales", "الشروط والأحكام"), [
 (("What 3AWIN is", "Ce qu'est 3AWIN", "ما هي عاون"),
  ("3AWIN is a donation-based crowdfunding platform in development. It is not a bank, payment institution or investment platform. Contributions are gifts: no equity, ownership, repayment, profit share or investment return.",
   "3AWIN est une plateforme de financement participatif par dons en développement. Ce n'est ni une banque, ni un établissement de paiement, ni une plateforme d'investissement. Les contributions sont des dons : ni parts, ni propriété, ni remboursement, ni rendement.",
   "عاون منصة تمويل جماعي بالتبرعات قيد التطوير. ليست بنكًا ولا مؤسسة دفع ولا منصة استثمار. المساهمات هبات: لا حصص ولا ملكية ولا سداد ولا مشاركة في الأرباح ولا عوائد.")),
 (("Sandbox mode", "Mode bac à sable", "الوضع التجريبي"),
  ("Currently every contribution is a simulation: Simulation — no real money. No card is charged and no funds are raised, held or transferred. Totals shown are simulated.",
   "Actuellement chaque contribution est une simulation : Simulation — no real money. Aucune carte n'est débitée et aucun fonds n'est levé, détenu ou transféré. Les totaux affichés sont simulés.",
   "حاليًا كل مساهمة هي محاكاة: Simulation — no real money. لا تُخصم بطاقة ولا تُجمع أو تُحتجز أو تُحوَّل أموال. الإجماليات المعروضة تجريبية.")),
 (("Accounts and eligibility", "Comptes et éligibilité", "الحسابات والأهلية"),
  ("You must provide accurate information and keep your credentials secret. Eligibility conditions (age, residence) are to be defined with legal counsel.",
   "Vous devez fournir des informations exactes et protéger vos identifiants. Les conditions d'éligibilité (âge, résidence) seront définies avec un conseil juridique.",
   "يجب تقديم معلومات صحيحة والحفاظ على سرية بيانات الدخول. تُحدَّد شروط الأهلية (السن والإقامة) مع مستشار قانوني.")),
 (("Campaigns and verification", "Campagnes et vérification", "الحملات والتحقق"),
  ("Campaign owners must be truthful and upload supporting evidence. A moderator reviews each campaign; approval records which checks were done and is not a guarantee of success or of future updates. Prohibited campaigns are listed in the Community Guidelines.",
   "Les porteurs de campagne doivent être sincères et fournir des justificatifs. Un modérateur examine chaque campagne ; l'approbation consigne les contrôles effectués et ne garantit ni le succès ni les mises à jour futures. Les campagnes interdites figurent dans les règles de la communauté.",
   "على صاحب الحملة الصدق ورفع إثباتات داعمة. يراجع مشرف كل حملة، ويسجل الاعتماد الفحوصات المنجزة ولا يضمن النجاح ولا صحة التحديثات المستقبلية. الحملات المحظورة مذكورة في إرشادات المجتمع.")),
 (("Suspension and removal", "Suspension et retrait", "الإيقاف والإزالة"),
  ("We may reject, suspend or remove campaigns or accounts that break these terms or the guidelines, or that appear fraudulent. Decisions are logged.",
   "Nous pouvons rejeter, suspendre ou retirer les campagnes ou comptes qui enfreignent ces conditions ou paraissent frauduleux. Les décisions sont journalisées.",
   "يجوز لنا رفض أو إيقاف أو إزالة الحملات أو الحسابات المخالفة لهذه الشروط أو التي تبدو احتيالية. تُسجَّل القرارات.")),
 (("Law, disputes and contact", "Droit applicable, litiges et contact", "القانون والنزاعات والتواصل"),
  ("Applicable law, jurisdiction, fees, liability limits and the future payment arrangement are not yet defined and require review by qualified Algerian legal counsel. Contact: [OFFICIAL_EMAIL].",
   "Le droit applicable, la juridiction, les frais, les limites de responsabilité et le futur dispositif de paiement ne sont pas encore définis et exigent la relecture d'un conseil juridique algérien qualifié. Contact : [OFFICIAL_EMAIL].",
   "لم تُحدَّد بعد القوانين الواجبة التطبيق والاختصاص والرسوم وحدود المسؤولية وترتيبات الدفع المستقبلية، وتتطلب مراجعة مستشار قانوني جزائري مؤهل. التواصل: [OFFICIAL_EMAIL].")),
])
doc("cookies", ("Cookie Policy", "Politique relative aux cookies", "سياسة ملفات الارتباط"), [
 (("Categories", "Catégories", "الفئات"),
  ("Necessary: session, security (CSRF) and remembering your cookie choice; always on. Functional: remembering preferences; off until you accept. Analytics: minimal, first-party, aggregate; off until you accept and currently not collected. Advertising: none.",
   "Nécessaires : session, sécurité (CSRF) et mémorisation de votre choix ; toujours actifs. Fonctionnels : mémorisation des préférences ; désactivés tant que vous n'acceptez pas. Analytiques : minimaux, internes, agrégés ; désactivés tant que vous n'acceptez pas et actuellement non collectés. Publicité : aucune.",
   "ضرورية: الجلسة والأمان (CSRF) وتذكّر اختيارك؛ مفعّلة دائمًا. وظيفية: تذكّر التفضيلات؛ معطلة حتى توافق. تحليلية: محدودة وداخلية ومجمّعة؛ معطلة حتى توافق وهي غير مفعّلة حاليًا. إعلانية: لا توجد.")),
 (("Cookies we set", "Cookies déposés", "الملفات المستخدمة"),
  ("sessionid (login session, until you log out or it expires), csrftoken (request protection), 3awin_consent (your choice, up to 180 days). No third-party cookies or embeds are used. Exact durations are to be re-verified before launch.",
   "sessionid (session de connexion), csrftoken (protection des requêtes), 3awin_consent (votre choix, jusqu'à 180 jours). Aucun cookie ni contenu tiers n'est utilisé. Les durées exactes seront revérifiées avant le lancement.",
   "sessionid (جلسة الدخول) وcsrftoken (حماية الطلبات) و3awin_consent (اختيارك لمدة تصل إلى 180 يومًا). لا تُستخدم ملفات أو مضمّنات من أطراف ثالثة. تُعاد مراجعة المدد قبل الإطلاق.")),
 (("Your choices", "Vos choix", "خياراتك"),
  ("On first visit you can Accept All, Reject Non-Essential or Customize Preferences, with equal prominence. Nothing optional is pre-selected. You can change your choice at any time in Privacy settings.",
   "À la première visite vous pouvez Tout accepter, Refuser le non essentiel ou Personnaliser, avec la même visibilité. Rien d'optionnel n'est présélectionné. Vous pouvez modifier votre choix à tout moment dans les paramètres de confidentialité.",
   "عند أول زيارة يمكنك قبول الكل أو رفض غير الضروري أو التخصيص بنفس الوضوح. لا شيء اختياري محدد مسبقًا. يمكنك تغيير اختيارك في أي وقت من إعدادات الخصوصية.")),
])
doc("refunds", ("Refund & Cancellation", "Remboursement et annulation", "الاسترداد والإلغاء"),[
 (("Sandbox today", "Aujourd'hui : bac à sable", "اليوم: الوضع التجريبي"),
  ("Simulated contributions involve no money, so there is nothing to refund. You can cancel a contribution while it is pending; settled simulated records cannot be changed.",
   "Les contributions simulées n'impliquent aucun argent : il n'y a rien à rembourser. Vous pouvez annuler une contribution en attente ; les enregistrements réglés ne sont pas modifiables.",
   "المساهمات التجريبية لا تتضمن مالًا فلا يوجد ما يُسترد. يمكنك إلغاء المساهمة وهي قيد الانتظار، ولا تُعدَّل السجلات المسوّاة.")),
 (("Future real payments", "Futurs paiements réels", "المدفوعات الحقيقية مستقبلًا"),
  ("Refund and cancellation rules for real payments have not been defined. They depend on the payment provider, banking rules and consumer-protection law and need legal review. We make no promise of automatic refunds and no claim that contributions can never be refunded.",
   "Les règles de remboursement et d'annulation pour de vrais paiements ne sont pas définies. Elles dépendent du prestataire, de la réglementation bancaire et du droit de la consommation et exigent une relecture juridique. Nous ne promettons pas de remboursement automatique ni n'affirmons que les contributions ne sont jamais remboursables.",
   "لم تُحدَّد قواعد الاسترداد والإلغاء للمدفوعات الحقيقية؛ فهي تعتمد على مزوّد الدفع والقواعد المصرفية وقانون حماية المستهلك وتتطلب مراجعة قانونية. لا نَعِد باسترداد تلقائي ولا نزعم أن المساهمات لا تُسترد أبدًا.")),
])
doc("guidelines", ("Community Guidelines", "Règles de la communauté", "إرشادات المجتمع"),[
 (("Be honest", "Soyez honnête", "كن صادقًا"),
  ("Describe real needs accurately. Do not invent stories, identities or documents.",
   "Décrivez des besoins réels avec exactitude. N'inventez ni histoires, ni identités, ni documents.",
   "صف الاحتياجات الحقيقية بدقة. لا تختلق قصصًا أو هويات أو مستندات.")),
 (("Not allowed", "Interdit", "غير مسموح"),
  ("Fraud; illegal activity; hate or violence; harassment; content you do not have the rights to; campaigns promising profit, equity, interest or repayment; misuse of other people's identity or medical data.",
   "Fraude ; activités illégales ; haine ou violence ; harcèlement ; contenus dont vous ne détenez pas les droits ; campagnes promettant profit, parts, intérêts ou remboursement ; usage abusif de l'identité ou des données médicales d'autrui.",
   "الاحتيال؛ الأنشطة غير القانونية؛ الكراهية والعنف؛ المضايقة؛ المحتوى الذي لا تملك حقوقه؛ الحملات التي تَعِد بربح أو حصص أو فوائد أو سداد؛ إساءة استخدام هوية الآخرين أو بياناتهم الطبية.")),
 (("Reporting", "Signalement", "الإبلاغ"),
  ("A report workflow is planned. Until then contact [OFFICIAL_EMAIL]. Moderators may reject, suspend or remove content.",
   "Un dispositif de signalement est prévu. En attendant, contactez [OFFICIAL_EMAIL]. Les modérateurs peuvent rejeter, suspendre ou retirer des contenus.",
   "نظام الإبلاغ مخطط له. حتى ذلك الحين راسل [OFFICIAL_EMAIL]. يجوز للمشرفين رفض المحتوى أو إيقافه أو إزالته.")),
])
doc("business", ("Business Information", "Informations sur l'entreprise", "معلومات الشركة"),[
 (("Status", "Statut", "الوضع"),
  ("3AWIN is under development. The legal entity is not yet registered and no licence is claimed. The fields below are placeholders and will be completed only with verified information.",
   "3AWIN est en développement. L'entité juridique n'est pas encore enregistrée et aucune licence n'est revendiquée. Les champs ci-dessous sont des espaces réservés, complétés uniquement avec des informations vérifiées.",
   "عاون قيد التطوير. لم يُسجَّل الكيان القانوني بعد ولا يُدّعى وجود أي ترخيص. الحقول أدناه عناصر نائبة ولن تُستكمل إلا ببيانات موثّقة.")),
 (("Details", "Coordonnées", "البيانات"),
  ("Legal entity: [LEGAL_ENTITY_NAME] · Address: [REGISTERED_ADDRESS] · Commercial register: [COMMERCIAL_REGISTRATION_NUMBER] · Tax ID: [TAX_IDENTIFICATION_NUMBER] · Email: [OFFICIAL_EMAIL] · Phone: [SUPPORT_PHONE]",
   "Entité : [LEGAL_ENTITY_NAME] · Adresse : [REGISTERED_ADDRESS] · Registre du commerce : [COMMERCIAL_REGISTRATION_NUMBER] · NIF : [TAX_IDENTIFICATION_NUMBER] · E-mail : [OFFICIAL_EMAIL] · Tél. : [SUPPORT_PHONE]",
   "الكيان: [LEGAL_ENTITY_NAME] · العنوان: [REGISTERED_ADDRESS] · السجل التجاري: [COMMERCIAL_REGISTRATION_NUMBER] · الرقم الجبائي: [TAX_IDENTIFICATION_NUMBER] · البريد: [OFFICIAL_EMAIL] · الهاتف: [SUPPORT_PHONE]")),
])
doc("verification", ("Campaign Verification Policy", "Politique de vérification des campagnes", "سياسة التحقق من الحملات"),[
 (("What is checked", "Ce qui est vérifié", "ما الذي يُفحص"),
  ("Depending on the category: healthcare — medical evidence and cost estimate; education — enrolment or admission evidence and cost estimate; humanitarian — evidence of the situation and intended use; business — project description, budget, responsible person and no-equity acknowledgement; organisations — registration and authority to act.",
   "Selon la catégorie : santé — justificatifs médicaux et devis ; éducation — preuve d'inscription ou d'admission et devis ; humanitaire — preuve de la situation et usage prévu ; entreprise — description, budget, responsable et reconnaissance d'absence de parts ; organisations — enregistrement et pouvoir d'agir.",
   "حسب الفئة: الصحة — إثباتات طبية وتقدير للتكلفة؛ التعليم — إثبات التسجيل أو القبول وتقدير التكلفة؛ الإنساني — إثبات الوضع والاستخدام المقصود؛ الأعمال — وصف المشروع والميزانية والمسؤول وإقرار عدم وجود حصص؛ المنظمات — التسجيل وصلاحية التصرف.")),
 (("Limits", "Limites", "الحدود"),
  ("The Verified label lists the checks performed. It does not guarantee success, the accuracy of future updates, or that funds will be used as stated.",
   "Le label Vérifié liste les contrôles effectués. Il ne garantit ni le succès, ni l'exactitude des mises à jour futures, ni l'usage des fonds tel qu'annoncé.",
   "تُسرد علامة «موثّق» الفحوصات المنجزة. ولا تضمن النجاح ولا صحة التحديثات المستقبلية ولا استخدام الأموال كما أُعلن.")),
 (("Records", "Traçabilité", "السجلات"),
  ("Each decision stores the reviewer, decision, time, reason and checks. Access to evidence is logged. A moderator cannot review their own campaign.",
   "Chaque décision enregistre le modérateur, la décision, l'heure, le motif et les contrôles. L'accès aux justificatifs est journalisé. Un modérateur ne peut pas examiner sa propre campagne.",
   "يسجل كل قرار المشرف والقرار والوقت والسبب والفحوصات. يُسجَّل الوصول إلى الإثباتات. لا يستطيع المشرف مراجعة حملته.")),
])
doc("copyright", ("Copyright & Takedown", "Droit d'auteur et retrait", "حقوق المؤلف وإزالة المحتوى"),[
 (("Your content", "Votre contenu", "محتواك"),
  ("Upload only images and text you created, or are licensed or authorised to use. You confirm you hold the rights. We keep records of the confirmation.",
   "Ne téléversez que des images et textes que vous avez créés ou êtes autorisé à utiliser. Vous confirmez détenir les droits. Nous conservons une trace de cette confirmation.",
   "لا ترفع إلا صورًا ونصوصًا من إنتاجك أو مرخّصة لك. تؤكد أنك تملك الحقوق، ونحتفظ بسجل هذا التأكيد.")),
 (("Complaints", "Réclamations", "الشكاوى"),
  ("If you believe content infringes your rights, write to [OFFICIAL_EMAIL] with the link, proof of ownership and your contact details. A takedown workflow and the applicable rules (Ordinance 03-05) are to be confirmed with counsel.",
   "Si vous estimez qu'un contenu porte atteinte à vos droits, écrivez à [OFFICIAL_EMAIL] avec le lien, une preuve de titularité et vos coordonnées. Le processus de retrait et les règles applicables (Ordonnance 03-05) sont à confirmer avec un conseil.",
   "إذا رأيت أن محتوى ينتهك حقوقك فراسل [OFFICIAL_EMAIL] مع الرابط وإثبات الملكية وبيانات الاتصال. تُؤكَّد آلية الإزالة والقواعد المنطبقة (الأمر 03-05) مع مستشار قانوني.")),
])

out = {}
for slug, d in D.items():
    out[slug] = {}
    for i, lang in enumerate(("en", "fr", "ar")):
        out[slug][lang] = {"title": d["title"][i], "sections": [{"h": h[i], "p": p[i]} for h, p in d["secs"]]}
(ROOT / "frontend" / "src" / "content" / "legal.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")

BANNER = "**DRAFT — REQUIRES REVIEW BY QUALIFIED ALGERIAN LEGAL COUNSEL BEFORE PRODUCTION USE.**"
FILES = {"privacy": "privacy-policy", "terms": "terms-and-conditions", "cookies": "cookie-policy", "refunds": "refund-and-cancellation-policy",
         "guidelines": "community-guidelines", "business": "business-disclosures", "verification": "campaign-verification-policy", "copyright": "copyright-and-takedown-policy"}
for slug, fn in FILES.items():
    e = out[slug]["en"]
    body = f"# {e['title']}\n\n{BANNER}\n\nVersion 0.1 · Last updated 2026-12-19 · Effective date: [EFFECTIVE_DATE] · Entity: [LEGAL_ENTITY_NAME] · Contact: [OFFICIAL_EMAIL]\n\nPublic Arabic and French versions: `frontend/src/content/legal.json` (generated by `frontend/tools/legal.py`).\n\n"
    body += "\n".join(f"## {s['h']}\n\n{s['p']}\n" for s in e["sections"])
    (ROOT / "docs" / "legal" / f"{fn}.md").write_text(body, encoding="utf-8")

def internal(fn, title, text):
    (ROOT / "docs" / "legal" / f"{fn}.md").write_text(f"# {title}\n\n{BANNER}\n\nVersion 0.1 · Last updated 2026-12-19 · Effective date: [EFFECTIVE_DATE] · Entity: [LEGAL_ENTITY_NAME] · Contact: [OFFICIAL_EMAIL]\n\n{text}\n", encoding="utf-8")
internal("cookie-consent-policy", "Cookie Consent Policy", "Consent banner shows Accept All, Reject Non-Essential and Customize Preferences with equal prominence. No optional category is pre-selected and no optional script runs before consent. The choice is stored in the first-party cookie `3awin_consent` (180 days) and recorded server-side (version, timestamp, purposes, choice, no IP address or user agent). The choice can be changed from Privacy settings. Consent version: `2026-12-draft-1`. Open: confirm duration limits and whether server-side recording needs a separate notice.")
internal("user-content-policy", "User Content Policy", "Owners keep rights in their content and grant 3AWIN a licence to display it on the platform while the campaign is public. Owners confirm they hold rights to all text and media. Prohibited content is listed in the Community Guidelines. Open: licence scope, duration after removal, moderation appeal process, liability allocation.")
internal("acceptable-use-policy", "Acceptable Use Policy", "No fraud, impersonation, scraping, automated account creation, attempts to bypass authorisation or security, uploading malware, or manipulating simulated contributions or totals. Accounts breaching this policy may be suspended. Open: sanctions ladder, appeal process.")
internal("data-retention-policy", "Data Retention Policy", "PLANNED SCHEDULE — NOT YET LEGALLY VALIDATED. Account data: while the account exists. Evidence documents: until the campaign is closed plus a period to be set by counsel, then deleted. Audit logs: kept for security and accountability; period to be set. Simulated contribution records: kept while the campaign exists. Consent records: kept as proof of consent. Deletion requests: reviewed by staff; no automated deletion job exists yet. Open questions: ANPDP requirements, maximum retention for identity and medical documents.")
internal("legal-review-checklist", "Legal Review Checklist", "Counsel must confirm, with official primary sources: (1) whether and how public fundraising appeals may be published online and by whom (Ordinance 77-03, Law 12-06); (2) whether the platform needs its own authorisation; (3) any payment, banking, foreign-exchange and settlement rules (Law 23-09 and BA regulations) before any real payment; (4) AML obligations; (5) personal data law 18-07 as amended (reported Law 25-11 — verify), ANPDP declaration, hosting/transfer abroad, processing of identity and medical documents, retention periods; (6) e-commerce law 18-05 applicability; (7) consumer protection law 09-03; (8) copyright Ordinance 03-05 takedown; (9) COSOB Regulation 23-01 relevance; (10) cookie/consent requirements; (11) eligibility, governing law, jurisdiction, liability, fees; (12) wilaya list codes 59-69 (primary Journal Officiel). Nothing in this repository is a legal conclusion.")
print("ok", len(out))
