import { Container } from '@/components/elements/container'
import {
  NavbarWithLogoActionsAndLeftAlignedLinks,
  NavbarLogo,
  NavbarLink,
} from '@/components/sections/navbar'
import { Main } from '@/components/elements/main'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavbarWithLogoActionsAndLeftAlignedLinks
        logo={
          <NavbarLogo href="/dashboard">
            <span className="font-display text-xl text-mauve-950">DeepVu</span>
          </NavbarLogo>
        }
        links={
          <>
            <NavbarLink href="/dashboard">Dashboard</NavbarLink>
          </>
        }
        actions={
          <NavbarLink href="/login">Sign Out</NavbarLink>
        }
      />
      <Main>
        <Container className="py-6">
          {children}
        </Container>
      </Main>
    </>
  )
}
