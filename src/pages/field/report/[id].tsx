
import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, Save, Building2, Edit2, X } from "lucide-react";
import Link from "next/link";
import { Report, Issue } from "@/types";
import { reportService } from "@/services/reportService";
import { generatePdf } from "@/lib/pdfGenerator";
import { mosqueService } from "@/services/mosqueService";

export default function EditReport() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const [report, setReport] = useState<Report | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (id && typeof id === 'string') {
      loadReport(id);
    }
  }, [id]);
  
  const loadReport = async (reportId: string) => {
    try {
      const data = await reportService.getReportById(reportId);
      setReport(data);
    } catch(error) {
      console.error("Failed to load report", error);
      setReport(null);
    }
  }

  const handleMosqueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!report) return;
    const { name, value } = e.target;
    setReport({
      ...report,
      mosques: {
        ...report.mosques,
        [name]: value,
      },
    });
  };

  const handleSaveChanges = async () => {
    if(!report) return;
    try {
      // 1. Update Mosque details
      await mosqueService.updateMosque(report.mosques.id, report.mosques);
      
      // 2. Update Report details (e.g. status)
      await reportService.updateReport(report.id, {
        status: report.status,
      });

      // 3. Update Issues (more complex, might need dedicated functions)
      // This part is simplified. A real app would loop through issues and update them.
      
      alert("Changes saved successfully!");
    } catch (error) {
      console.error("Failed to save changes", error);
      alert("Error saving changes.");
    }
  };
  
  const handleGeneratePDF = async () => {
    if (!report) return;
    setIsGeneratingPDF(true);
    try {
      const fontResponse = await fetch("/fonts/Tajawal-Regular.ttf");
      const font = await fontResponse.arrayBuffer();
      
      const doc = generatePdf(report, font);
      doc.save(`report-${report.mosques.name}-${report.id.substring(0, 6)}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (isLoading || !user || !report) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/field">
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Reports
            </Button>
          </Link>
          <h1 className="text-4xl font-bold">Edit Report: {report.mosques.name}</h1>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleGeneratePDF} disabled={isGeneratingPDF}>
            <Download className="w-4 h-4 mr-2" />
            {isGeneratingPDF ? "Generating..." : "Generate PDF"}
          </Button>
          <Button onClick={handleSaveChanges}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Mosque Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input name="name" value={report.mosques.name} onChange={handleMosqueChange} />
              <Input name="supervisor_name" value={report.mosques.supervisor_name} onChange={handleMosqueChange} />
              <Input name="supervisor_phone" value={report.mosques.supervisor_phone} onChange={handleMosqueChange} />
              <Input name="district" value={report.mosques.district} onChange={handleMosqueChange} />
              <Input name="city" value={report.mosques.city} onChange={handleMosqueChange} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Issues ({report.report_issues?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.report_issues?.map((issue) => (
                <Card key={issue.id}>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>{issue.main_items.name}</span>
                      <Button variant="ghost" size="sm"><Edit2 className="w-4 h-4" /></Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>{issue.notes}</p>
                    <h4 className="font-semibold mt-2">Sub-items:</h4>
                    {issue.issue_items.map(item => (
                       <div key={item.id} className="text-sm">
                         - {item.sub_items.name} (Qty: {item.quantity})
                       </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
