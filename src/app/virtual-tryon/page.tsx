"use client";
import { useState, useEffect } from "react";

export default function VirtualTryOn() {
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);
  const [step, setStep] = useState(1);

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
        fetch("http://localhost:5235/api/backgrounds"),
        fetch("http://localhost:5235/api/poses"),
        fetch("http://localhost:5235/api/effects"),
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

  // Generate action
  const handleGenerate = () => {
    alert("✅ Virtual try-on generated!");
    console.log({
      userImage,
      selectedBackground,
      selectedPose,
      selectedEffect,
      wardrobeItems,
    });
  };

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
            <div className="preview-grid">
              {userImagePreview && <img src={userImagePreview} alt="User" />}
              {selectedBackground && <img src={selectedBackground.bg_image_url} alt="Background" />}
              {selectedPose && <img src={selectedPose.pose_image_url} alt="Pose" />}
              {selectedEffect && <img src={selectedEffect.effect_image_url} alt="Effect" />}
              {wardrobeItems.map((item, i) => (
                <img key={i} src={item.image_url} alt={item.name} />
              ))}
            </div>
            <button onClick={handleGenerate} className="generate-btn">
              Generate
            </button>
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
