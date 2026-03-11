<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <title>Sitemap — Gen Z Store</title>
        <meta name="robots" content="noindex, nofollow"/>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #0a0a0a;
            color: #e5e5e5;
            min-height: 100vh;
          }
          .container {
            max-width: 1100px;
            margin: 0 auto;
            padding: 40px 24px;
          }
          .header {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 8px;
          }
          .header img {
            height: 36px;
            width: auto;
          }
          h1 {
            font-size: 28px;
            font-weight: 700;
            color: #ffffff;
          }
          .subtitle {
            color: #888;
            font-size: 14px;
            margin-bottom: 32px;
          }
          .stats {
            display: flex;
            gap: 16px;
            margin-bottom: 32px;
          }
          .stat-card {
            background: #141414;
            border: 1px solid #262626;
            border-radius: 12px;
            padding: 20px 28px;
            text-align: center;
          }
          .stat-value {
            font-size: 32px;
            font-weight: 800;
            color: #ffffff;
          }
          .stat-label {
            font-size: 12px;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 4px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            background: #141414;
            border: 1px solid #262626;
            border-radius: 12px;
            overflow: hidden;
          }
          thead th {
            background: #1a1a1a;
            color: #aaa;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 14px 16px;
            text-align: left;
            border-bottom: 1px solid #262626;
          }
          tbody tr {
            border-bottom: 1px solid #1e1e1e;
          }
          tbody tr:last-child {
            border-bottom: none;
          }
          tbody tr:hover {
            background: #1a1a1a;
          }
          td {
            padding: 12px 16px;
            font-size: 13px;
            vertical-align: middle;
          }
          td a {
            color: #60a5fa;
            text-decoration: none;
            word-break: break-all;
          }
          td a:hover {
            text-decoration: underline;
          }
          .priority-high {
            color: #34d399;
            font-weight: 700;
          }
          .priority-medium {
            color: #fbbf24;
            font-weight: 600;
          }
          .priority-low {
            color: #888;
          }
          .badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
            background: #262626;
            color: #ccc;
          }
          .img-thumb {
            width: 32px;
            height: 32px;
            object-fit: cover;
            border-radius: 6px;
            vertical-align: middle;
            margin-right: 8px;
            border: 1px solid #333;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            color: #555;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="https://www.genzstoree.site/logo.png" alt="Gen Z Store"/>
            <h1>XML Sitemap</h1>
          </div>
          <p class="subtitle">This sitemap helps search engines discover and index pages on genzstoree.site</p>

          <div class="stats">
            <div class="stat-card">
              <div class="stat-value"><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></div>
              <div class="stat-label">Total URLs</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>URL</th>
                <th>Last Modified</th>
                <th>Frequency</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              <xsl:for-each select="sitemap:urlset/sitemap:url">
                <xsl:sort select="sitemap:priority" order="descending"/>
                <tr>
                  <td>
                    <xsl:if test="image:image/image:loc">
                      <img class="img-thumb" src="{image:image/image:loc}" alt=""/>
                    </xsl:if>
                    <a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc"/></a>
                  </td>
                  <td><xsl:value-of select="sitemap:lastmod"/></td>
                  <td><span class="badge"><xsl:value-of select="sitemap:changefreq"/></span></td>
                  <td>
                    <xsl:attribute name="class">
                      <xsl:choose>
                        <xsl:when test="sitemap:priority &gt;= 0.8">priority-high</xsl:when>
                        <xsl:when test="sitemap:priority &gt;= 0.5">priority-medium</xsl:when>
                        <xsl:otherwise>priority-low</xsl:otherwise>
                      </xsl:choose>
                    </xsl:attribute>
                    <xsl:value-of select="sitemap:priority"/>
                  </td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>

          <p class="footer">Generated by Gen Z Store — www.genzstoree.site</p>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
