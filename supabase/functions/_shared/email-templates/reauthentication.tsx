/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface ReauthenticationEmailProps {
  token: string
}

const LOGO_URL = 'https://wxpxwmkkyvjiluchsioh.supabase.co/storage/v1/object/public/email-assets/logo.png'
const SITE_NAME = 'Gen Z Store'

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your {SITE_NAME} verification code: {token}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={heroCard}>
          <Img src={LOGO_URL} alt={SITE_NAME} width="120" height="auto" style={logo} />
          <Heading style={heroTitle}>Verification code</Heading>
          <Text style={heroSubtitle}>Confirm it's you.</Text>
        </Section>

        <Section style={contentCard}>
          <Heading style={h2}>Your code</Heading>
          <Text style={text}>
            Use the code below to confirm your identity on <strong>{SITE_NAME}</strong>:
          </Text>
          <Section style={codeBox}>
            <Text style={codeStyle}>{token}</Text>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            This code expires shortly. If you didn't request this, you can safely ignore this email.
          </Text>
        </Section>

        <Text style={brandFooter}>
          {SITE_NAME} · Karachi, Pakistan · WhatsApp +92 312 4027080
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

const TEAL = '#14b8a6'
const DARK = '#0a1f2c'

const main = { backgroundColor: '#ffffff', fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", margin: 0, padding: 0 }
const container = { maxWidth: '560px', margin: '0 auto', padding: '20px 16px' }
const heroCard = { backgroundColor: DARK, borderRadius: '16px 16px 0 0', padding: '36px 32px 32px', textAlign: 'center' as const }
const logo = { margin: '0 auto 18px', display: 'block' }
const heroTitle = { fontSize: '24px', fontWeight: '700' as const, color: '#ffffff', margin: '0 0 8px', letterSpacing: '-0.01em' }
const heroSubtitle = { fontSize: '13px', color: '#7dd3c0', margin: 0, fontWeight: '400' as const, letterSpacing: '0.02em' }
const contentCard = { backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 16px 16px', padding: '32px 28px' }
const h2 = { fontSize: '18px', fontWeight: '600' as const, color: DARK, margin: '0 0 14px' }
const text = { fontSize: '14px', color: '#475569', lineHeight: '1.65', margin: '0 0 20px' }
const codeBox = { backgroundColor: '#f1f5f9', border: `2px dashed ${TEAL}`, borderRadius: '12px', padding: '20px', textAlign: 'center' as const, margin: '0 0 24px' }
const codeStyle = { fontFamily: "'Space Grotesk', Courier, monospace", fontSize: '32px', fontWeight: '700' as const, color: DARK, margin: 0, letterSpacing: '8px' }
const hr = { borderColor: '#e5e7eb', margin: '8px 0 16px' }
const footer = { fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }
const brandFooter = { fontSize: '11px', color: '#94a3b8', textAlign: 'center' as const, margin: '20px 0 0', letterSpacing: '0.03em' }
