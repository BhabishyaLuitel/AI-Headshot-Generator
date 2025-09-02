document.addEventListener('DOMContentLoaded', () => {
    // --- Modal Controls ---
    const generatorModal = document.getElementById('generator-modal');
    const openGeneratorBtns = document.querySelectorAll('.open-generator-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');

    const openModal = () => {
        generatorModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    };
    const closeModal = () => {
        generatorModal.classList.add('fade-out-animation');
        setTimeout(() => {
            generatorModal.classList.remove('active', 'fade-out-animation');
            document.body.style.overflow = ''; // Restore background scrolling
        }, 300);
    };

    openGeneratorBtns.forEach(btn => btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
    }));
    closeModalBtn.addEventListener('click', closeModal);
    generatorModal.addEventListener('click', (e) => {
        if (e.target === generatorModal) closeModal();
    });

    // --- Generator Logic ---
    const dropZone = document.getElementById('drop-zone');
    const imageUpload = document.getElementById('image-upload');
    const imagePreview = document.getElementById('image-preview');
    const uploadPrompt = document.getElementById('upload-prompt');
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-btn');
    const loadingIndicator = document.getElementById('loading-indicator');
    const resultImage = document.getElementById('result-image');
    const errorMessage = document.getElementById('error-message');
    
    let uploadedImageBase64 = null;
    let uploadedMimeType = null;

    // Image Upload
    const preventDefaults = (e) => { e.preventDefault(); e.stopPropagation(); };
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => dropZone.addEventListener(eventName, preventDefaults));
    ['dragenter', 'dragover'].forEach(eventName => dropZone.classList.add('border-indigo-500'));
    ['dragleave', 'drop'].forEach(eventName => dropZone.classList.remove('border-indigo-500'));
    dropZone.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
    dropZone.addEventListener('click', () => imageUpload.click());
    imageUpload.addEventListener('change', (e) => handleFile(e.target.files[0]));

    function handleFile(file) {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showError('Please upload a valid image file.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            showError('Image must be under 10MB.');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImageBase64 = e.target.result.split(',')[1];
            uploadedMimeType = file.type;
            imagePreview.src = e.target.result;
            imagePreview.classList.remove('hidden');
            uploadPrompt.classList.add('hidden');
            generateBtn.disabled = false;
            downloadBtn.disabled = true; // Reset download button
            resultImage.src = 'https://placehold.co/600x600/f1f5f9/94a3b8?text=Your+Result';
            errorMessage.textContent = '';
        };
        reader.readAsDataURL(file);
    }

    function showError(message) { errorMessage.textContent = message; }

    // API Call
    async function makeGeminiApiCall(payload) {
        const apiKey = "";
        const model = 'gemini-2.5-flash-image-preview';
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        // Exponential backoff for retries
        for (let i = 0, delay = 1000; i < 3; i++, delay *= 2) {
            try {
                const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
                }
                return await response.json();
            } catch (error) {
                console.error(`Attempt ${i + 1} failed:`, error.message);
                if (i === 2) throw error;
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    // Generation Process
    generateBtn.addEventListener('click', async () => {
        if (!uploadedImageBase64) return showError('Please upload an image first.');
        setLoadingState(true);
        const prompt = `Generate a professional, high-quality, photorealistic corporate-style headshot of the person in this image. The background should be a simple, out-of-focus office or studio setting with neutral tones (like light gray or soft blue). The lighting should be soft and flattering, typical of a professional photoshoot. The person should be wearing professional business attire. The final image should be suitable for a LinkedIn profile or CV. Maintain the person's likeness and core features.`;
        const payload = {
            contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: uploadedMimeType, data: uploadedImageBase64 } }] }],
            generationConfig: { responseModalities: ['IMAGE'] },
        };
        try {
            const result = await makeGeminiApiCall(payload);
            const base64Data = result?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
            if (!base64Data) throw new Error("No image data in API response.");
            resultImage.src = `data:image/png;base64,${base64Data}`;
            downloadBtn.disabled = false;
        } catch (error) {
            showError('Generation failed. Please try again.');
            resultImage.src = 'https://placehold.co/600x600/fecaca/991b1b?text=Generation+Failed';
        } finally {
            setLoadingState(false);
        }
    });

    function setLoadingState(isLoading) {
        if (isLoading) {
            generateBtn.disabled = true;
            generateBtn.innerHTML = `<svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span class="ml-2">Generating...</span>`;
            loadingIndicator.classList.remove('hidden');
            errorMessage.textContent = '';
        } else {
            generateBtn.disabled = false;
            generateBtn.innerHTML = `<span>Generate Headshot</span>`;
            loadingIndicator.classList.add('hidden');
        }
    }

    // Download
    downloadBtn.addEventListener('click', () => {
        if (resultImage.src && !resultImage.src.startsWith('https://placehold.co')) {
            const link = document.createElement('a');
            link.href = resultImage.src;
            link.download = 'professional-headshot.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    });
});