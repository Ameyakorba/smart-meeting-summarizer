const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    });
}

const audioInput = document.getElementById('audioInput');
const fileNameDisplay = document.getElementById('fileName');
const audioPlayer = document.getElementById('audioPlayer');

audioInput.addEventListener('change', function() {
    if (this.files && this.files[0]) {
        const file = this.files[0];
        fileNameDisplay.textContent = file.name;
        
        const url = URL.createObjectURL(file);
        audioPlayer.src = url;
    }
});

async function handleSummarize() {
    const file = audioInput.files[0];
    if (!file) {
        alert("Please select an audio file first!");
        return;
    }

    const transcriptBox = document.getElementById('transcript');
    const summaryBox = document.getElementById('summary');
    const pointsBox = document.getElementById('points');
    const downloadBtn = document.getElementById('downloadBtn');

    transcriptBox.textContent = "Transcribing audio... Please wait.";
    summaryBox.textContent = "Generating summary...";
    pointsBox.textContent = "Extracting important points...";
    if (downloadBtn) downloadBtn.style.display = 'none';

    const formData = new FormData();
    formData.append('audio', file);

    try {
        const response = await fetch('/summarize', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.error) {
            alert("Error: " + data.error);
            transcriptBox.textContent = "Error occurred.";
        } else {
            transcriptBox.textContent = data.transcript;
            summaryBox.textContent = data.summary;
            pointsBox.textContent = data.points; // Displays bullet points

            if (downloadBtn) downloadBtn.style.display = 'block';
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("An error occurred during processing. Please check your terminal for details.");
        transcriptBox.textContent = "Processing failed.";
    }
}

async function downloadPDF() {
    const summary = document.getElementById('summary').textContent;
    const points = document.getElementById('points').textContent;

    try {
        const response = await fetch('/generate_pdf', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                summary: summary, 
                points: points 
            })
        });

        if (!response.ok) throw new Error("Failed to generate PDF");

        const blob = await response.blob();
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "Meeting_Minutes.pdf";
        document.body.appendChild(a);
        a.click();
        
        window.URL.revokeObjectURL(url);
        a.remove();
    } catch (error) {
        console.error("PDF Error:", error);
        alert("Could not generate PDF. Make sure 'fpdf' is installed in your Python environment.");
    }
}