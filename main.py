import time
import random

sentences = [
    "The quick brown fox jumps over the lazy dog.", 
    "She sells seashells by the seashore.",
    "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
    "I scream, you scream, we all scream for ice cream.",           
    "To be or not to be, that is the question."
]

def calculate_accuracy(original, user_input):
    correct_chars = sum(1 for i, char in enumerate(user_input) if i < len(original) and char == original[i])
    accuracy = (correct_chars / len(original)) * 100
    return accuracy

def typing_test():
    sentence = random.choice(sentences)
    print("Type the following sentence as accurately and quickly as possible:")
    print(sentence)


    input("Press Enter to start...")
    start_time = time.time()
    user_input = input("\nStart typing:\n ")
    end_time = time.time()
    
    time_taken = end_time - start_time
    accuracy = calculate_accuracy(sentence, user_input)
    word_count = len(user_input.split())
    if time_taken > 0:
        wpm = (word_count / time_taken) * 60
    else:
        wpm = 0.0
    
    print(f"Time taken: {time_taken:.2f} seconds")
    print(f"Accuracy: {accuracy:.2f}%")
    print(f"Words per minute (WPM): {wpm:.2f}")
    print(f"Typing speed: {wpm:.2f} WPM")
typing_test()
