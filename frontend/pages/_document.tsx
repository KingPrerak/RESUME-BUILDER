import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta name="description" content="AI-powered resume builder with job description tailoring and ATS optimization" />
        <meta name="keywords" content="resume, AI, ATS, job, builder, career, professional" />
        <meta name="author" content="AI Resume Builder Team" />
        
        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        
        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        
        {/* Theme color */}
        <meta name="theme-color" content="#3B82F6" />
        <meta name="msapplication-TileColor" content="#3B82F6" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="AI Resume Builder" />
        <meta property="og:description" content="Create ATS-optimized resumes tailored to specific job descriptions using AI" />
        <meta property="og:image" content="/og-image.png" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="AI Resume Builder" />
        <meta name="twitter:description" content="Create ATS-optimized resumes tailored to specific job descriptions using AI" />
        <meta name="twitter:image" content="/twitter-image.png" />
        
        {/* CSS Variables for theming */}
        <style jsx>{`
          :root {
            --toast-bg: #ffffff;
            --toast-color: #1f2937;
            --toast-border: #e5e7eb;
          }
          
          [data-theme="dark"] {
            --toast-bg: #1f2937;
            --toast-color: #f9fafb;
            --toast-border: #374151;
          }
        `}</style>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
