import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-upload-pdf',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './upload-pdf.html',
  styleUrls: ['./upload-pdf.css'],
})
export class UploadPdfComponent {
  
  file: File | null = null;
  jobDescription: string = "";
  prompt: string = "";
  theme: string = "elegant";  // default theme

  downloadUrl: string | null = null;
  isLoading = false;

  themes: string[] = [
    "elegant",
    "paper",
    "flat",
    "modern",
    "kendall",
    "stackoverflow"
  ];

  constructor(private http: HttpClient) {}

  onFileSelected(event: any) {
    this.file = event.target.files[0] ?? null;
  }

  submit() {
    if (!this.file) {
      alert("Please upload a resume file!");
      return;
    }

    if (!this.jobDescription.trim()) {
      alert("Job description is required!");
      return;
    }

    this.isLoading = true;
    this.downloadUrl = null;

    const formData = new FormData();
    formData.append("resume", this.file);
    formData.append("jobDescription", this.jobDescription);
    formData.append("prompt", this.prompt);
    formData.append("theme", this.theme);

    this.http.post("http://localhost:5013/api/gemini/generate", formData, {
      responseType: "blob",
      observe: "response"
    })
    .subscribe({
      next: (response) => {
  this.isLoading = false;

  const contentType = response.headers.get("Content-Type") ?? "";

  // If backend returned JSON error
  if (contentType.includes("application/json")) {
    if (response.body) {
      const reader = new FileReader();
      reader.onload = () => {
        const errorText = reader.result?.toString() ?? "Unknown server error";
        alert("Error from server:\n" + errorText);
      };
      reader.readAsText(response.body);
    }
    return;
  }

  // ✅ FORCE DOWNLOAD
  if (response.body) {
    const pdfBlob = new Blob([response.body], { type: 'application/pdf' });

    const fileName =
      response.headers.get("Content-Disposition")
        ?.split("filename=")[1]
        ?.replace(/"/g, "") ??
      `Resume_${this.theme}.pdf`;

    const url = window.URL.createObjectURL(pdfBlob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  } else {
    alert("Server did not return a valid file.");
  }
},


      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        console.error("Error:", error);

        // If backend returned a blob containing JSON error
        if (error.error instanceof Blob) {
          const reader = new FileReader();
          reader.onload = () => {
            const text = reader.result?.toString() ?? "Unknown error";
            alert("Error from server:\n" + text);
          };
          reader.readAsText(error.error);
        } else {
          alert("Something went wrong. Try again.");
        }
      }
    });
  }
}
