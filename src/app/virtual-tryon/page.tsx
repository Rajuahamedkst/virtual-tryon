"use client";
import { useState, useEffect } from "react";

const IMGBB_API_KEY = "56e84312d788fcdf018db42d28178873";

export default function VirtualTryOn() {
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Progress tracking states
  const [currentGenerationStep, setCurrentGenerationStep] = useState("");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [stepImages, setStepImages] = useState<{
    avatar?: string;
    withTops?: string;
    withBottoms?: string;
    withBackground?: string;
  }>({});

  // User's uploaded image
  const [userImage, setUserImage] = useState<File | null>(null);
  const [userImagePreview, setUserImagePreview] = useState<string>("");

  // Selected options
  const [selectedBackground, setSelectedBackground] = useState<any>(null);
  const [selectedPose, setSelectedPose] = useState<any>(null);
  const [selectedEffect, setSelectedEffect] = useState<any>(null);

  // API data
  const [backgrounds, setBackgrounds] = useState<any[]>([]);
  const [poses, setPoses] = useState<any[]>([]);
  const [effects, setEffects] = useState<any[]>([]);

  // Load wardrobe from localStorage
  useEffect(() => {
    const storedWardrobe = JSON.parse(localStorage.getItem("wardrobe") || "[]");
    setWardrobeItems(storedWardrobe);
  }, []);

  // Fetch backgrounds, poses, effects
  useEffect(() => {
    const fetchData = async () => {
      const [bgRes, poseRes, effectRes] = await Promise.all([
        fetch("https://virtual-tryon-backend-omega.vercel.app/api/backgrounds"),
        fetch("https://virtual-tryon-backend-omega.vercel.app/api/poses"),
        fetch("https://virtual-tryon-backend-omega.vercel.app/api/effects"),
      ]);

      const bgData = await bgRes.json();
      const poseData = await poseRes.json();
      const effectData = await effectRes.json();
      if (bgData.success) setBackgrounds(bgData.backgrounds);
      if (poseData.success) setPoses(poseData.poses);
      if (effectData.success) setEffects(effectData.effects);
    };

    fetchData();
  }, []);

  // Log selections
  useEffect(() => {
    if (selectedBackground) {
      console.log(
        `🖼️ Background Selected: "${selectedBackground.name}"`,
        "\nDescription:", selectedBackground.description
      );
    }
  }, [selectedBackground]);

  useEffect(() => {
    if (selectedPose) {
      console.log(
        `🤸 Pose Selected: "${selectedPose.name}"`,
        "\nDescription:", selectedPose.description
      );
    }
  }, [selectedPose]);

  useEffect(() => {
    if (selectedEffect) {
      console.log(
        `✨ Effect Selected: "${selectedEffect.name}"`,
        "\nDescription:", selectedEffect.description || "No description"
      );
    }
  }, [selectedEffect]);

  // Handle user image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUserImage(file);
      setUserImagePreview(URL.createObjectURL(file));
    }
  };

  // Navigation
  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  // ============================================
  // Upload Image to ImgBB
  // ============================================
  const uploadToImgBB = async (file: File): Promise<string> => {
    try {
      console.log("📤 Uploading image to ImgBB...");
      
      const formData = new FormData();
      formData.append("image", file);
      formData.append("key", IMGBB_API_KEY);

      const response = await fetch("https://api.imgbb.com/1/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error?.message || "ImgBB upload failed");
      }

      const imageUrl = data.data.url;
      console.log("✅ Image uploaded to ImgBB:", imageUrl);
      
      return imageUrl;
    } catch (error: any) {
      console.error("❌ ImgBB upload error:", error);
      throw new Error(`Failed to upload image: ${error.message}`);
    }
  };

  // ============================================
  // Handle Image Generation with Step Tracking
  // ============================================
  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      setProgress(0);
      setCompletedSteps([]);
      setStepImages({});
      setCurrentGenerationStep("Preparing...");

      console.log("🟢 Starting image generation...");

      // Upload user image to ImgBB first
      if (!userImage) {
        throw new Error("No user image selected");
      }

      // Step 1: Upload image (20%)
      setProgress(20);
      setCurrentGenerationStep("Uploading your image...");
      const userImageUrl = await uploadToImgBB(userImage);
      console.log("🖼️ User Image URL:", userImageUrl);
      setCompletedSteps(prev => [...prev, "Image uploaded"]);

      // Prepare payload
      const payload = {
        userId: "user_123",
        userImage: userImageUrl,
        wardrobeItems: wardrobeItems,
        selectedPose: selectedPose?.description || null,
        selectedBackground: selectedBackground?.description || null,
        selectedEffect: selectedEffect?.description || null,
      };

      console.log("📦 Payload to be sent:", payload);

      // Step 2: Creating avatar (40%)
      setProgress(40);
      setCurrentGenerationStep("Creating your avatar from your face...");

      const response = await fetch("http://localhost:5235/api/virtual-tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("📬 API Response status:", response.status);

      const data = await response.json();
      console.log("📥 API Response body:", data);

      if (!data.success) throw new Error(data.error);

      // Step 2 Complete: Avatar created (40%)
      if (data.results?.avatar) {
        setCurrentGenerationStep("✅ Avatar created from your face!");
        setStepImages(prev => ({ ...prev, avatar: data.results.avatar }));
        setCompletedSteps(prev => [...prev, "Avatar created from face"]);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Step 3: Apply tops (60%)
      const tops = wardrobeItems.filter(item => item.typecategory === 'tops');
      if (tops.length > 0 && data.results?.withTops) {
        setProgress(60);
        setCurrentGenerationStep(`Applying ${tops.length} top${tops.length > 1 ? 's' : ''}...`);
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setCurrentGenerationStep(`✅ Applied ${tops.map((t: any) => t.name).join(', ')}`);
        setStepImages(prev => ({ ...prev, withTops: data.results.withTops }));
        setCompletedSteps(prev => [...prev, `Applied tops: ${tops.map((t: any) => t.name).join(', ')}`]);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Step 4: Apply bottoms (80%)
      const bottoms = wardrobeItems.filter(item => item.typecategory === 'bottoms');
      if (bottoms.length > 0 && data.results?.withBottoms) {
        setProgress(80);
        setCurrentGenerationStep(`Applying ${bottoms.length} bottom${bottoms.length > 1 ? 's' : ''}...`);
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setCurrentGenerationStep(`✅ Applied ${bottoms.map((b: any) => b.name).join(', ')}`);
        setStepImages(prev => ({ ...prev, withBottoms: data.results.withBottoms }));
        setCompletedSteps(prev => [...prev, `Applied bottoms: ${bottoms.map((b: any) => b.name).join(', ')}`]);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Step 5: Change background (90%)
      if (selectedBackground && data.results?.withBackground) {
        setProgress(90);
        setCurrentGenerationStep("Changing background...");
        await new Promise(resolve => setTimeout(resolve, 300));
        
        setCurrentGenerationStep("✅ Background changed!");
        setStepImages(prev => ({ ...prev, withBackground: data.results.withBackground }));
        setCompletedSteps(prev => [...prev, `Background: ${selectedBackground.name}`]);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      console.log("✅ Generation completed!");
      console.log("🖼️ Final Image:", data.generatedImageUrl);

      setProgress(100);
      setCurrentGenerationStep("✨ Complete!");
      setGeneratedImageUrl(data.generatedImageUrl);
      setIsGenerating(false);

      alert("✅ Your virtual try-on is ready!");

    } catch (error: any) {
      console.error("❌ Error during generation:", error.message);
      setError(error.message);
      setIsGenerating(false);
      setProgress(0);
      setCurrentGenerationStep("");
    }
  };

  // ============================================
  // UI Render
  // ============================================
  return (
    <div className="tryon-container">
      <h1>🎨 Virtual Try-On</h1>

      {/* Step Indicators */}
      <div className="steps-indicator">
        <span className={step === 1 ? "active" : ""}>1. Upload</span>
        <span className={step === 2 ? "active" : ""}>2. Background</span>
        <span className={step === 3 ? "active" : ""}>3. Pose</span>
        <span className={step === 4 ? "active" : ""}>4. Effect</span>
        <span className={step === 5 ? "active" : ""}>5. Preview</span>
      </div>

      {/* Step Content */}
      <div className="step-content">
        {step === 1 && (
          <div className="upload-step">
            <input type="file" accept="image/*" onChange={handleImageUpload} />
            {userImagePreview && (
              <img src={userImagePreview} alt="User Upload" className="preview-img" />
            )}
          </div>
        )}

        {step === 2 && (
          <div className="background-step">
            <h3>Select a Background</h3>
            <div className="options-grid">
              {backgrounds.map((bg) => (
                <img
                  key={bg.id}
                  src={bg.bg_image_url}
                  alt={bg.name}
                  className={selectedBackground?.id === bg.id ? "selected" : ""}
                  onClick={() => setSelectedBackground(bg)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="pose-step">
            <h3>Select a Pose</h3>
            <div className="options-grid">
              {poses.map((pose) => (
                <img
                  key={pose.id}
                  src={pose.pose_image_url}
                  alt={pose.name}
                  className={selectedPose?.id === pose.id ? "selected" : ""}
                  onClick={() => setSelectedPose(pose)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="effect-step">
            <h3>Select an Effect</h3>
            <div className="options-grid">
              {effects.map((eff) => (
                <img
                  key={eff.id}
                  src={eff.effect_image_url}
                  alt={eff.name}
                  className={selectedEffect?.id === eff.id ? "selected" : ""}
                  onClick={() => setSelectedEffect(eff)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="preview-step">
            <h3>Preview & Generate</h3>

            {/* Preview Grid */}
            <div className="preview-grid">
              {userImagePreview && (
                <div className="preview-item">
                  <img src={userImagePreview} alt="Your Photo" />
                  <p>Your Photo</p>
                </div>
              )}

              {wardrobeItems.map((item, i) => (
                <div key={i} className="preview-item">
                  <img src={item.image_url} alt={item.name} />
                  <p>{item.name}</p>
                </div>
              ))}

              {selectedBackground && (
                <div className="preview-item">
                  <img src={selectedBackground.bg_image_url} alt="Background" />
                  <p>{selectedBackground.name}</p>
                </div>
              )}

              {selectedPose && (
                <div className="preview-item">
                  <img src={selectedPose.pose_image_url} alt="Pose" />
                  <p>{selectedPose.name}</p>
                </div>
              )}

              {selectedEffect && (
                <div className="preview-item">
                  <img src={selectedEffect.effect_image_url} alt="Effect" />
                  <p>{selectedEffect.name}</p>
                </div>
              )}
            </div>

            {/* Generate Button */}
            {!isGenerating && !generatedImageUrl && (
              <button onClick={handleGenerate} className="generate-btn" disabled={isGenerating}>
                🎨 Generate Virtual Try-On
              </button>
            )}

            {/* Enhanced Progress Indicator with Steps */}
            {isGenerating && (
              <div className="progress-container">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <p className="progress-text">{progress}% Complete</p>
                <p className="progress-message">{currentGenerationStep}</p>
                
                {/* Step-by-step progress list */}
                <div className="steps-list">
                  <h4>Progress:</h4>
                  <ul>
                    {completedSteps.map((step, index) => (
                      <li key={index} className="completed-step">
                        ✅ {step}
                      </li>
                    ))}
                    {currentGenerationStep && !completedSteps.includes(currentGenerationStep) && (
                      <li className="current-step">⏳ {currentGenerationStep}</li>
                    )}
                  </ul>
                </div>

                {/* Show intermediate images */}
                <div className="intermediate-images">
                  {stepImages.avatar && (
                    <div className="intermediate-image">
                      <img src={stepImages.avatar} alt="Avatar" />
                      <p>Your Avatar</p>
                    </div>
                  )}
                  {stepImages.withTops && (
                    <div className="intermediate-image">
                      <img src={stepImages.withTops} alt="With Tops" />
                      <p>With Tops</p>
                    </div>
                  )}
                  {stepImages.withBottoms && (
                    <div className="intermediate-image">
                      <img src={stepImages.withBottoms} alt="With Bottoms" />
                      <p>With Bottoms</p>
                    </div>
                  )}
                  {stepImages.withBackground && (
                    <div className="intermediate-image">
                      <img src={stepImages.withBackground} alt="With Background" />
                      <p>With Background</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="error-container">
                <p className="error-text">❌ {error}</p>
                <button onClick={() => setError(null)}>Dismiss</button>
              </div>
            )}

            {/* Generated Result */}
            {generatedImageUrl && (
              <div className="result-container">
                <h3>🎉 Your Virtual Try-On Result!</h3>
                <img src={generatedImageUrl} alt="Generated Result" className="generated-image" />
                <div className="result-actions">
                  <button
                    onClick={() => window.open(generatedImageUrl, "_blank")}
                    className="btn-primary"
                  >
                    📥 Download Full Size
                  </button>
                  <button
                    onClick={() => {
                      setGeneratedImageUrl(null);
                      setProgress(0);
                      setStep(1);
                      setCompletedSteps([]);
                      setStepImages({});
                    }}
                    className="btn-secondary"
                  >
                    🔄 Create Another
                  </button>
                  <button
                    onClick={() => {
                      alert("Added to your gallery!");
                    }}
                    className="btn-success"
                  >
                    💾 Save to Gallery
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="navigation-buttons">
        {step > 1 && <button onClick={prevStep}>Previous</button>}
        {step < 5 && (
          <button
            onClick={nextStep}
            disabled={
              (step === 1 && !userImagePreview) ||
              (step === 2 && !selectedBackground) ||
              (step === 3 && !selectedPose) ||
              (step === 4 && !selectedEffect)
            }
          >
            Next
          </button>
        )}
      </div>

    </div>
  );
}