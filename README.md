# Peephole · Secure Property Viewing

🇪🇸 [Leer en español](README.es.md)

[![CI status on dev](https://img.shields.io/github/actions/workflow/status/femCodersClub-vonage-program/secure-property-viewing/ci.yml?branch=dev&label=CI%20dev&logo=githubactions&logoColor=white&labelColor=1f2937&style=flat-square)](https://github.com/femCodersClub-vonage-program/secure-property-viewing/actions/workflows/ci.yml?query=branch%3Adev)
[![CI status on main](https://img.shields.io/github/actions/workflow/status/femCodersClub-vonage-program/secure-property-viewing/ci.yml?branch=main&label=CI%20main&logo=githubactions&logoColor=white&labelColor=1f2937&style=flat-square)](https://github.com/femCodersClub-vonage-program/secure-property-viewing/actions/workflows/ci.yml?query=branch%3Amain)
[![Live demo status](https://img.shields.io/website?url=https%3A%2F%2Fclient-production-c53a.up.railway.app&label=demo&up_message=online&down_message=offline&logo=railway&logoColor=white&labelColor=1f2937&style=flat-square)](https://client-production-c53a.up.railway.app)
[![Last commit on dev](https://img.shields.io/github/last-commit/femCodersClub-vonage-program/secure-property-viewing/dev?label=last%20commit&logo=github&logoColor=white&labelColor=1f2937&style=flat-square)](https://github.com/femCodersClub-vonage-program/secure-property-viewing/commits/dev)
[![Open issues](https://img.shields.io/github/issues/femCodersClub-vonage-program/secure-property-viewing?logo=github&logoColor=white&labelColor=1f2937&style=flat-square)](https://github.com/femCodersClub-vonage-program/secure-property-viewing/issues)
[![MIT license](https://img.shields.io/badge/license-MIT-1f2937?style=flat-square)](LICENSE)
[![Accessibility target: WCAG 2.1 AA](https://img.shields.io/badge/accessibility%20target-WCAG%202.1%20AA-1f2937?style=flat-square)](docs/adr/0003-accessibility-and-dependencies.md)
[![FemCoders Club](https://img.shields.io/badge/community-FemCoders%20Club-1f2937?style=flat-square)](https://www.femcodersclub.com)

A web platform for remote property visits with anti-fraud verification, built with Vonage APIs as part of the **FemCoders Club with Vonage** projects and mentoring program.

> Status: in development. What already works is listed in the [build status](docs/user-journeys.md#build-status), and the tech stack is decided in [ADR 0001](docs/adr/0001-tech-stack.md).

## Table of contents

1. [About the project](#about-the-project)  
2. [MVP scope](#mvp-scope)  
3. [What it solves and how we integrate Vonage](#what-it-solves-and-how-we-integrate-vonage)  
4. [Tech stack](#tech-stack)  
5. [How we work](#how-we-work)  
6. [Documentation](#documentation)  
7. [Team](#team)  
8. [Security and personal data](#security-and-personal-data)  
9. [Code of conduct](#code-of-conduct)  
10. [License](#license)

## About the project

Looking for a rental apartment has become fertile ground for scams: listings with stolen photos, impersonated agencies, deposits paid upfront for homes that do not exist, and visits where the person showing the apartment has no connection to it.

Peephole starts from a simple idea: **nobody should pay money upfront without first confirming that the apartment exists and that the person advertising it is who they claim to be**. To achieve this, the platform verifies the phone number of every party, enables live video visits of the property and keeps all communication within its own channel.

The scenario is a real estate agency in Catalonia that publishes properties, reviews requests from property owners and handles visits.

## MVP scope

The program lasts six weeks, so the MVP focuses on what gives the project its purpose: confirming that the apartment exists and that every party is who they claim to be.

**In the MVP**

- The three [user journeys](docs/user-journeys.md): visitor, owner and agency dashboard  
- Catalog of properties for sale and for rent, loaded from seed data  
- Phone verification via SMS OTP, and Silent Authentication where the mobile operator supports it  
- One-to-one guided video visit  
- Multi-party visit, so a second interested person or the owner can join  
- Visit confirmation by SMS  
- SMS to the owner when the agency receives, approves or rejects her listing request  
- A safety call to the visitor after the visit  
- Request management and visit calendar in the agency dashboard

**Planned for later**

- Video call between the owner and the agency  
- SMS visit reminders  
- WhatsApp Business notifications  
- Signing or ratification by video with the property manager, and two-step verification of all parties  
- Recording of video sessions  
- In-platform payments  
- Integration with real property portals

## What it solves and how we integrate Vonage

[![Vonage Verify API](https://img.shields.io/badge/Verify%20API-1f2937?logo=vonage&logoColor=white&style=for-the-badge)](docs/vonage.md#verify-api)
[![Vonage Video API](https://img.shields.io/badge/Video%20API-1f2937?logo=vonage&logoColor=white&style=for-the-badge)](docs/vonage.md#video-api)
[![Vonage Messages API](https://img.shields.io/badge/Messages%20API-1f2937?logo=vonage&logoColor=white&style=for-the-badge)](docs/vonage.md#messages-api)
[![Vonage Voice API](https://img.shields.io/badge/Voice%20API-1f2937?logo=vonage&logoColor=white&style=for-the-badge)](docs/vonage.md#voice-api)

| Fraud vector | Risk | Vonage module that mitigates it |
| :---- | :---- | :---- |
| **Ghost listing or fake identity**: advertiser using a disposable number or a bot | Unverified advertiser: there is no way to know whether the person is real or using a temporary number | **Verify API**: SMS OTP to verify the advertiser's phone number, with Silent Authentication where the mobile operator supports it |
| **Non-existent apartment or stolen photos**: the property does not match the listing | Misrepresented property: the photos are fake or belong to another property | **Video API**: live interactive visit to confirm that the property exists and matches the listing |
| **Phishing or diversion to external channels**: malicious links or payments through opaque channels | Fraudulent links and payments outside official channels | **Messages API**: notifications always sent from the platform's official channel, so communication is secure and traceable |
| **Asking for money before signing**: a deposit to "hold" the property or a fee to see it, right after the visit | The visitor pays before any contract exists, and the agency never finds out | **Voice API**: after the video visit, an automated call asks the visitor whether anyone asked for money, and a "yes" raises an alert on the agency dashboard |
| **Multiple sales or fake deposits** *(later)*: lack of traceability and double bookings | The same property is booked or sold to several people, with upfront payments and no guarantees | **Video API + Verify API**: signing or ratification with the property manager by video, and two-step verification of all parties before any payment order |

How we use each API, and the Vonage SDKs, CLI and MCP servers that support development, are described in [`docs/vonage.md`](docs/vonage.md).

## Tech stack

![React](https://img.shields.io/badge/React-1f2937?logo=react&logoColor=white&style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-1f2937?logo=typescript&logoColor=white&style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-1f2937?logo=vite&logoColor=white&style=for-the-badge)
![React Router](https://img.shields.io/badge/React%20Router-1f2937?logo=reactrouter&logoColor=white&style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-1f2937?logo=tailwindcss&logoColor=white&style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-1f2937?logo=vitest&logoColor=white&style=for-the-badge)
![Java](https://img.shields.io/badge/Java-1f2937?logo=openjdk&logoColor=white&style=for-the-badge)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-1f2937?logo=springboot&logoColor=white&style=for-the-badge)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-1f2937?logo=postgresql&logoColor=white&style=for-the-badge)
![Flyway](https://img.shields.io/badge/Flyway-1f2937?logo=flyway&logoColor=white&style=for-the-badge)
![Railway](https://img.shields.io/badge/Railway-1f2937?logo=railway&logoColor=white&style=for-the-badge)

| Layer | Technology |
| :---- | :---- |
| `client/` | React 19, TypeScript 7, Vite 8, React Router 8 and Tailwind CSS 4, with oxlint, Prettier and Vitest |
| `server/` | Java 21, Spring Boot 4.1 and Maven, with Spotless |
| Database | PostgreSQL 17 with Flyway migrations |
| Communications | Vonage, through the Java Server SDK and the Video Client SDK |
| Deployment | Railway, with the client, the server and PostgreSQL as separate services |

The reasons, the alternatives we discarded and the trade-offs are in [ADR 0001](docs/adr/0001-tech-stack.md), the deployment in [ADR 0002](docs/adr/0002-deployment-railway.md), the accessibility target and the dependency policy in [ADR 0003](docs/adr/0003-accessibility-and-dependencies.md), and the agency sign-in in [ADR 0004](docs/adr/0004-agency-sign-in.md). The high-level [architecture](docs/architecture/README.md) is independent of the stack.

## How we work

[![GitHub Project board](https://img.shields.io/badge/GitHub%20Project-board-1f2937?logo=github&logoColor=white&style=flat-square)](https://github.com/orgs/femCodersClub-vonage-program/projects/3)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-1f2937?logo=conventionalcommits&logoColor=white&style=flat-square)](https://www.conventionalcommits.org/)

We follow Spec-Driven Development, record technical decisions as ADRs, track tasks in a [GitHub Project](https://github.com/orgs/femCodersClub-vonage-program/projects/3) and integrate every change through reviewed pull requests against `dev`. AI is part of our daily work, with its own configuration and rules versioned in the repository.

The full workflow, the repository structure, the testing strategy, how we use AI and the Definition of Done are in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Documentation

| Document | Content |
| :---- | :---- |
| [`docs/setup.md`](docs/setup.md) | How to run the project on your own computer, step by step |
| [`docs/user-journeys.md`](docs/user-journeys.md) | The visitor, owner and agency dashboard journeys, step by step |
| [`docs/vonage.md`](docs/vonage.md) | Vonage APIs and developer tools |
| [`docs/architecture/`](docs/architecture/README.md) | Architecture diagrams, main flow and design principles |
| [`docs/adr/`](docs/adr/) | The project's architecture decisions |
| [`docs/guides/`](docs/guides/README.md) | Short guides on problems the whole team runs into, written in Spanish |
| [`docs/presentations/`](docs/presentations/) | Project presentations, such as the one from the mentoring session [*Is this a real rental listing or a scam?*](docs/presentations/real-listing-or-scam.pdf) |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Workflow, conventions, testing, AI usage and repository structure |

## Team

<table>
<tr>
<td align="center" width="120">
<a href="https://github.com/Irina-Ichim"><img src="https://github.com/Irina-Ichim.png" width="96" alt="Irina Ichim" /></a>
</td>
<td>
<strong>Irina Ichim</strong><br />
Tech lead and mentor<br />
<a href="https://www.linkedin.com/in/irina-ichim-desarrolladora/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Irina Ichim on LinkedIn" /></a>
<a href="https://github.com/Irina-Ichim"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Irina Ichim on GitHub" /></a>
</td>
<td align="center" width="120">
<a href="https://github.com/Nelicah"><img src="https://github.com/Nelicah.png" width="96" alt="Cande Zamora" /></a>
</td>
<td>
<strong>Cande Zamora</strong><br />
Participant<br />
<a href="https://www.linkedin.com/in/cande-zamora-125301349/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Cande Zamora on LinkedIn" /></a>
<a href="https://github.com/Nelicah"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Cande Zamora on GitHub" /></a>
</td>
<td align="center" width="120">
<a href="https://github.com/may-leth"><img src="https://github.com/may-leth.png" width="96" alt="Mayleth Carrascal" /></a>
</td>
<td>
<strong>Mayleth Carrascal</strong><br />
Participant<br />
<a href="https://www.linkedin.com/in/maylethcarrascal/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Mayleth Carrascal on LinkedIn" /></a>
<a href="https://github.com/may-leth"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Mayleth Carrascal on GitHub" /></a>
</td>
</tr>
<tr>
<td align="center" width="120">
<a href="https://github.com/Kat-lev"><img src="https://github.com/Kat-lev.png" width="96" alt="Kat Leverton" /></a>
</td>
<td>
<strong>Kat Leverton</strong><br />
Participant<br />
<a href="https://www.linkedin.com/in/kat-leverton/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Kat Leverton on LinkedIn" /></a>
<a href="https://github.com/Kat-lev"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Kat Leverton on GitHub" /></a>
</td>
<td align="center" width="120">
<a href="https://github.com/alvi103-png"><img src="https://github.com/alvi103-png.png" width="96" alt="Viviana Andrango" /></a>
</td>
<td>
<strong>Viviana Andrango</strong><br />
Participant<br />
<a href="https://www.linkedin.com/in/viviana-andrango/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Viviana Andrango on LinkedIn" /></a>
<a href="https://github.com/alvi103-png"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Viviana Andrango on GitHub" /></a>
</td>
<td align="center" width="120">
<a href="https://github.com/damcb1"><img src="https://github.com/damcb1.png" width="96" alt="Damaris Castro" /></a>
</td>
<td>
<strong>Damaris Castro</strong><br />
Participant<br />
<a href="https://www.linkedin.com/in/damariscastro/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?logo=linkedin&logoColor=white" alt="Damaris Castro on LinkedIn" /></a>
<a href="https://github.com/damcb1"><img src="https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white" alt="Damaris Castro on GitHub" /></a>
</td>
</tr>
</table>

A project developed within the **FemCoders Club** program with the support of **Vonage**, which provides the API credits, a technical workshop and guidance from its team.

## Security and personal data

The application handles phone numbers, so even though it is a portfolio project we treat it with the same care as a real one:

- During development only **test data** is used: the team's own phone numbers with their consent, or Vonage test numbers  
- Credentials are never committed to the repository: `.env` is in `.gitignore`, and `.env.example` only lists the variable names, with placeholder values and no hints such as hosts, users or database names  
- Sensitive files are excluded from the reach of AI assistants in `.claude/settings.json`  
- If you find a vulnerability, the way to report it is described in [`SECURITY.md`](SECURITY.md)

## Code of conduct

This project follows the [FemCoders Club code of conduct](https://www.femcodersclub.com/codigo-de-conducta) (in Spanish), which sets out the community's rules of conduct at events, on Slack, on social media and in programs, including group projects.

## License

This project is distributed under the [MIT](LICENSE) license.
