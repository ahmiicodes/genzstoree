/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface EmailChangeEmailProps {
  siteName: string
  email: string
  newEmail: string
  confirmationUrl: string
}

const LOGO_URL = 'https://wxpxwmkkyvjiluchsioh.supabase.co/storage/v1/object/public/email-assets/logo.png'

export const EmailChangeEmail = ({ siteName, email, newEmail, confirmationUrl }: EmailChangeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email change for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={heroCard}>
          <Img src={LOGO_URL} alt={siteName} width="120" height="auto" style={logo} />
          <Heading style={heroTitle}>Email change request</Heading>
          <Text style={heroSubtitle}>Confirm to keep your account secure.</Text>
        </Section>

        <Section style={contentCard}>
          <Heading style={h2}>Confirm your new email</Heading>
          <Text style={text}>
            You requested to change your <strong>{siteName}</strong> email from{' '}
            <Link href={`mailto:${email}`} style={link}>{email}</Link>{' '}to{' '}
            <Link href={`mailto:${newEmail}`} style={link}>{newEmail}</Link>.
          </Text>
          <Section style={buttonWrap}>
            <Button style={button} href={confirmationUrl}>Confirm Email Change</Button>
          </Section>
          <Text style={smallText}>Or copy this link:</Text>
          <Text style={linkText}>{confirmationUrl}</Text>
          <Hr style={hr} />
          <Text style={footer}>
            If you didn't request this change, please secure your account immediately.
          </Text>
        </Section>

        <Text style={brandFooter}>
          {siteName} · Karachi, Pakistan · WhatsApp +92 312 4027080
        </Text>
      </Container>
    </Body>
  </Html>
)

export default EmailChangeEmail

const TEAL = '#14b8a6'
const TEAL_DARK = '#0d9488'
const DARK = '#0a1f2c'

const main = { backgroundColor: '#ffffff', fontFamily: "'Plus Jakarta Sans', Arial, sans-serif", margin: 0, padding: 0 }
const container = { maxWidth: '560px', margin: '0 auto', padding: '20px 16px' }
const heroCard = { backgroundColor: DARK, borderRadius: '16px 16px 0 0', padding: '36px 32px 32px', textAlign: 'center' as const }
const logo = { margin: '0 auto 18px', display: 'block' }
const heroTitle = { fontSize: '24px', fontWeight: '700' as const, color: '#ffffff', margin: '0 0 8px', letterSpacing: '-0.01em' }
const heroSubtitle = { fontSize: '13px', color: '#7dd3c0', margin: 0, fontWeight: '400' as const, letterSpacing: '0.02em' }
const contentCard = { backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 16px 16px', padding: '32px 28px' }
const h2 = { fontSize: '18px', fontWeight: '600' as const, color: DARK, margin: '0 0 14px' }
const text = { fontSize: '14px', color: '#475569', lineHeight: '1.65', margin: '0 0 24px' }
const buttonWrap = { textAlign: 'center' as const, margin: '0 0 24px' }
const button = { backgroundColor: TEAL, color: '#ffffff', fontSize: '14px', fontWeight: '600' as const, borderRadius: '12px', padding: '14px 32px', textDecoration: 'none', display: 'inline-block', letterSpacing: '0.02em' }
const smallText = { fontSize: '12px', color: '#94a3b8', margin: '0 0 6px' }
const linkText = { fontSize: '12px', color: TEAL_DARK, margin: '0 0 16px', wordBreak: 'break-all' as const }
const link = { color: TEAL_DARK, textDecoration: 'underline', fontWeight: '500' as const }
const hr = { borderColor: '#e5e7eb', margin: '24px 0 16px' }
const footer = { fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }
const brandFooter = { fontSize: '11px', color: '#94a3b8', textAlign: 'center' as const, margin: '20px 0 0', letterSpacing: '0.03em' }
