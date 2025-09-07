#!/bin/bash

# Script to set the Groq API key for local development

echo "Setting Groq API key for local development..."

# Prompt user for their Groq API key
echo "Please enter your Groq API key (get one from https://console.groq.com/keys):"
read -s GROQ_API_KEY

# Validate that a key was entered
if [ -z "$GROQ_API_KEY" ]; then
    echo "No API key entered. Exiting."
    exit 1
fi

# Create a temporary file with the key
echo "GROQ_API_KEY=$GROQ_API_KEY" > .dev.vars

echo "Groq API key has been set in .dev.vars file for local development!"
echo "This file will be automatically used when running wrangler pages dev"
