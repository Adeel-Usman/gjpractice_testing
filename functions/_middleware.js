export async function onRequest(context) {
  const url = new URL(context.request.url);

  // Redirect all traffic from the pages.dev domain to the custom domain
  if (url.hostname === "gjpractice.pages.dev") {
    url.hostname = "gjpractice.com";
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
}
