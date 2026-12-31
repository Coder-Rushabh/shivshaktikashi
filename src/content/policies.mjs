// Privacy policy, terms and refund policy. Change `policyDate` in site.mjs whenever these change.
// These describe what the site does today: no accounts, payments or mailing list. The analytics and
// cookie wording follows `analytics` in site.mjs. If you add anything else, update this file first.
export const policies = ({ site, date, gallery, ga4, clarity }) => {
  const tools = [ga4 && 'Google Analytics', clarity && 'Microsoft Clarity'].filter(Boolean), tracked = tools.length > 0, named = tools.join(' and ');
  const mail = (subject, text) => `<a href="mailto:${site.email}?subject=${encodeURIComponent(subject)}">${text}</a>`;
  const contact = `<ul><li>Email: ${mail('Question', site.email)}</li><li>Phone and WhatsApp: <a href="tel:${site.tel}">${site.phone}</a></li><li>Address: ${site.address}, India</li></ul>`;
  return [
    {
      path: '/privacy', title: 'Privacy Policy',
      description: 'What ShivShaktiKashi collects, why, how long we keep it, and how to see or delete it.',
      lead: 'What we collect, why we need it, how long we keep it, and how to have it deleted.',
      html: `
<h2>In short</h2>
<ul><li>This website has no accounts, payments or advertising${tracked ? ', and uses analytics only if you allow it' : ', analytics or tracking'}.</li><li>We only receive your details when you choose to message, call or email us.</li><li>We don’t sell your data, send marketing messages, or use it to train AI.</li><li>You can ask to see, correct or delete your data at any time.</li></ul>
<h2>What we collect</h2>
<p><strong>When you browse:</strong> our hosting company handles technical details such as your IP address and browser type, to deliver pages and keep the site secure. We don’t use them to identify you.</p>
<p><strong>When you use a form:</strong> the form writes a message for you and opens WhatsApp. Nothing you type is sent to us or stored by this website. We receive it only if you press send in WhatsApp. Your own browser keeps the message until you close the tab, so that you can open WhatsApp again if it didn’t work.</p>
<p><strong>When you contact us:</strong> we receive your name, number or email address, and what you tell us, such as dates, number of travellers and special needs.</p>
<p><strong>When you book:</strong> hotels, transport and some temples may require names, ages and identity documents. We ask only for what your booking needs. Please don’t send identity documents until we ask for them.</p>
<h2>Why we use it</h2>
<p>To answer you, prepare a quote, arrange your journey, handle payments and refunds, and meet our legal duties. We rely on your consent, or on the law where it requires us to keep records. We don’t make automated decisions about you.</p>
<h2 id="cookies">Cookies</h2>
${tracked ? `<p>If you press “Allow” on the cookie banner, we load ${named} to see which pages are used and where people get stuck. ${clarity ? 'Clarity records clicks, scrolling and page views as anonymous replays, and hides what you type. ' : ''}If you press “No, thanks”, nothing is loaded. Your choice is saved in your browser. Change it at any time with “Cookie settings” at the bottom of the page.</p>` : '<p>This website sets no cookies and loads no third-party trackers, which is why you don’t see a cookie banner. If that changes, we will ask first, and nothing optional will load unless you agree.</p>'}
<h2>Who handles your data</h2>
<table><thead><tr><th>Who</th><th>What for</th></tr></thead><tbody>
<tr><td>Vercel</td><td>Hosts this website and handles technical logs</td></tr>
<tr><td>WhatsApp (Meta)</td><td>Carries the messages you send us, under its own privacy policy</td></tr>
<tr><td>Google</td><td>Our Gmail address, and Google Maps if you open our map link</td></tr>
${ga4 ? '<tr><td>Google Analytics</td><td>Counts visits, only if you allow it</td></tr>\n' : ''}${clarity ? '<tr><td>Microsoft Clarity</td><td>Shows how pages are used, only if you allow it</td></tr>\n' : ''}<tr><td>Hotels, drivers, guides, railways, airlines and temples</td><td>Only the details each one needs for your booking</td></tr>
</tbody></table>
<p>Some of these companies may handle data outside India. We may also share data if the law requires it.</p>
<h2>How long we keep it</h2>
<table><thead><tr><th>Data</th><th>Kept for</th></tr></thead><tbody>
<tr><td>Enquiries that don’t become a booking</td><td>Up to 12 months after our last message</td></tr>
<tr><td>Identity documents</td><td>Deleted within 30 days after your journey ends</td></tr>
<tr><td>Booking and payment records</td><td>Up to 8 years, for tax and accounting law</td></tr>
<tr><td>Guest photos</td><td>Until you ask us to remove them</td></tr>
</tbody></table>
<h2 id="your-data">See, correct or delete your data</h2>
<p>Email us with one of these links, or message us on WhatsApp:</p>
<ul><li>${mail('Please send me a copy of my data', 'Ask for a copy of your data')}</li><li>${mail('Please correct my data', 'Ask us to correct your data')}</li><li>${mail('Please delete my data', 'Ask us to delete your data')}</li><li>${mail('I withdraw my consent', 'Withdraw your consent')}</li></ul>
<p>We may ask you to write from the number or email you used before, so we don’t give your data to someone else. We will reply within 30 days. If the law makes us keep something, we will tell you what and why. You can also name someone to act for you if you die or can’t act yourself.</p>
<h2>Photos of guests</h2>
<p>Our <a href="${gallery}">gallery</a> shows people who have travelled with us. If you are in a photo and want it removed, ${mail('Please remove my photo', 'email us')} and we’ll take it down. You don’t need to give a reason.</p>
<h2>Children</h2>
<p>Our booking forms are for adults. If a person under 18 is travelling, a parent or guardian must book for them, give us their details and agree to our using them. If a child has contacted us without a parent’s agreement, tell us and we will delete the data.</p>
<h2>AI</h2>
<p>We don’t use your data to train AI, and we ask AI training crawlers not to copy this site. We can’t force every crawler to obey.</p>
<h2>Security</h2>
<p>This website is served over an encrypted connection, and only people working on your journey should see your details. No system is perfectly secure. If a breach affects your data, we will tell you and the authorities as the law requires.</p>
<h2>Complaints</h2>
<p>Please write to us first. We acknowledge complaints within 48 hours and aim to settle them within one month. You can also complain to the Data Protection Board of India under the Digital Personal Data Protection Act, 2023.</p>
${contact}` },
    {
      path: '/terms', title: 'Terms of Service',
      description: 'The terms for using this website and booking a journey with ShivShaktiKashi.',
      lead: 'The terms for using this website and for booking a journey with us.',
      html: `
<h2>Who we are</h2><p>${site.name} arranges spiritual journeys in India.</p>${contact}
<h2>Booking</h2>
<ul><li>Sending a form or message is a request, not a booking, and doesn’t commit you to pay.</li><li>A booking is made when we confirm the dates, inclusions and full price in writing and you accept.</li><li>You must be 18 or over to book. A parent or guardian must book for anyone younger.</li><li>Please give correct details for everyone travelling, including any health or mobility needs.</li></ul>
<h2>Price</h2>
<ul><li>Package prices are per person unless we say otherwise. Totals on the website are estimates.</li><li>Anything not listed as included is extra. We tell you about every extra and tax before you pay, and add nothing afterwards without your agreement.</li><li>There are no subscriptions and nothing renews automatically.</li></ul>
<h2>Cancelling</h2><p>See our <a href="/refunds">refund policy</a>.</p>
<h2>Your journey</h2>
<ul><li>Temples set their own rules on entry, dress, phones, timings and special darshan. We can help with bookings but can’t promise entry or a queue time.</li><li>Weather, crowds, closures and official orders can change a plan. We will tell you quickly and offer the closest alternative we can.</li><li>Some journeys include treks and high places. Ask your doctor if you are unsure, and consider travel insurance.</li><li>Follow local laws, and respect holy places and other guests.</li></ul>
<h2>Our responsibility</h2>
<p>We are responsible for arranging your journey with reasonable care. Hotels, airlines, railways and temples run their own services, and we will help you if something goes wrong with one. Nothing in these terms takes away your rights under Indian consumer law.</p>
<h2>This website</h2>
<ul><li>We try to keep information correct and the site available, but we don’t promise it will always be online or free of mistakes. Check temple timings before you travel.</li><li>Text and photos belong to us or to the people named on our <a href="/photo-credits">photo credits</a> page. Please ask before reusing ours. You may not use this site’s content or guest photos to train AI.</li><li>If something here uses your work without permission, ${mail('Copyright notice', 'email us')} with a link to it and we’ll look into it promptly.</li></ul>
<h2>Complaints and law</h2>
<p>We acknowledge complaints within 48 hours and aim to settle them within one month. Indian law applies to these terms, and you can always use the consumer forum the law gives you.</p>
<h2>Changes</h2>
<p>The terms that apply to your booking are the ones dated in your booking message. These are dated ${date}.</p>` },
    {
      path: '/refunds', title: 'Refund Policy',
      description: 'How to cancel a journey with ShivShaktiKashi and what you get back.',
      lead: 'How to cancel, and what you get back.',
      html: `
<h2>If you cancel</h2>
<table><thead><tr><th>When you tell us</th><th>What you get back</th></tr></thead><tbody>
<tr><td>7 days or more before departure</td><td>Everything you paid us</td></tr>
<tr><td>Less than 7 days before departure</td><td>What you paid, less costs we can’t recover from hotels, transport and other suppliers. We will show you those costs.</td></tr>
</tbody></table>
<h2>If we cancel</h2><p>You can choose another date or get back everything you paid us.</p>
<h2>If your plan changes on the way</h2><p>If we can’t provide something included in your package and there is no fair replacement, we refund its cost.</p>
<h2>How to cancel</h2>
<p>Message us on WhatsApp at ${site.phone} or ${mail('Cancel my booking', 'email us')} with your name and travel date. You don’t need to give a reason. The time you send the message is the time that counts.</p>
<h2>When you get your money</h2><p>We send refunds within 10 working days of agreeing the amount, to the account you paid from where possible. Your bank may take longer to show it.</p>
<h2>Questions</h2>${contact}` },
  ];
};
