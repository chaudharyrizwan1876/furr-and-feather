// Renders structured data safely: "<" is escaped so text such as a product
// description containing "</script>" can never break out of the tag.
export default function JsonLd({ data }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
