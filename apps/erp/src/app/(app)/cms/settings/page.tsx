import HeaderSection from "@/components/cms/header-section";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Label} from "@/components/ui/label";
import {Input} from '@/components/ui/input'
import { Button } from "@/components/ui/button";


export default function CmsSettingPage() {
	return (
		<div>
      <HeaderSection
				showButton={false}
				title={"Paramétre du site"}
				description={"Gérez les paramètres du site public."}
			/>

			<div className="px-4 mt-8">
				<div className="w-full">
					<Tabs defaultValue="entreprise" orientation="horizontal" className="flex flex-col! justify-center">
						<TabsList className="flex justify-center">
							<TabsTrigger value="entreprise">
								Entreprise
							</TabsTrigger>
						</TabsList>
						<TabsContent value="entreprise">
							<Card>
								<CardTitle>Entreprise</CardTitle>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</div>
		</div>
	)
}