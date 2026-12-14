import { SettingsManager } from "@/components/cms/settings-manager";
import HeaderSection from "@/components/cms/header-section";

export default function CmsSettingPage() {
  return (
    <div className="flex flex-col gap-6">
      <HeaderSection
        showButton={false}
        title="Paramètres du site"
        description="Gérez les paramètres du site public."
      />
      <SettingsManager />
    </div>
  );
}
