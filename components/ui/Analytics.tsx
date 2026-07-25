import Script from "next/script";

export function Analytics() {
  const mixpanelToken = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  return (
    <>
      {mixpanelToken && (
        <>
          <Script src="https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js" strategy="lazyOnload" />
          <Script id="mixpanel-init" strategy="lazyOnload">{`
            window.mixpanel && window.mixpanel.init(${JSON.stringify(mixpanelToken)}, {
              track_pageview: false,
              persistence: "localStorage",
              ignore_dnt: false
            });
          `}</Script>
        </>
      )}
      {clarityId && (
        <Script id="clarity-init" strategy="lazyOnload">{`
          (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window,document,"clarity","script",${JSON.stringify(clarityId)});
        `}</Script>
      )}
    </>
  );
}
