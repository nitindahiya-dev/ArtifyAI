import torch
from model import ArtClassifier  # Assuming model.py is in the same dir

# Load model
model = ArtClassifier(num_classes=2)
try:
    model.load_state_dict(torch.load('models/checkpoint.pt', map_location=torch.device('cpu')))  # Load checkpoint
    model.eval()
    print("Model loaded successfully.")
except FileNotFoundError:
    print("Checkpoint not found. Train the model first.")
except Exception as e:
    print(f"Error loading model: {e}")

# Dummy inference test
dummy_input = torch.randn(1, 3, 128, 128)  # Adjust size to match training data
output = model(dummy_input)
print("Dummy output:", output)  # Should print tensor with shape [1, 2]