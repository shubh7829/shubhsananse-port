import React from "react";
import WorksPage from "./works.jsx";
import BackstagePage from "./backstage.jsx";
import ContactPage from "./contact.jsx";
import ResumePage from "./resume.jsx";
import CredentialsPage from "./credentials.jsx";
import ExperiencePage from "./experience.jsx";
import SkillsPage from "./skills.jsx";
import AboutPage from "./about.jsx";

const PAGES = {
  works: WorksPage,
  backstage: BackstagePage,
  contact: ContactPage,
  resume: ResumePage,
  credentials: CredentialsPage,
  experience: ExperiencePage,
  skills: SkillsPage,
  about: AboutPage,
};

export default function StationPageContent(props) {
  if (!props.stationId || !props.pageVisible) return null;
  const Page = PAGES[props.stationId];
  if (!Page) return null;
  return <Page {...props} />;
}
