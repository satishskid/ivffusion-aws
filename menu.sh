#!/bin/bash

# Quick menu for Primary Care AI Assistant

while true; do
    clear
    echo "========================================="
    echo "  Primary Care AI Assistant - Quick Menu"
    echo "========================================="
    echo ""
    echo "📁 Project Status:"
    if lsof -i :5555 > /dev/null 2>&1; then
        echo "  🟢 Vite server: RUNNING (port 5555)"
    else
        echo "  🔴 Vite server: STOPPED"
    fi
    
    if lsof -i :8788 > /dev/null 2>&1; then
        echo "  🟢 Wrangler server: RUNNING (port 8788)"
    else
        echo "  🔴 Wrangler server: STOPPED"
    fi
    
    echo ""
    echo "📋 Quick Actions:"
    echo "  1. Start development servers"
    echo "  2. Stop development servers"
    echo "  3. Check server status"
    echo "  4. Verify complete setup"
    echo "  5. Show project status"
    echo "  6. Set/refresh Groq API key"
    echo "  7. View quick reference guide"
    echo "  8. View project overview"
    echo ""
    echo "📖 Documentation:"
    echo "  9. Quick start guide"
    echo "  10. Complete setup guide"
    echo "  11. Scripts reference"
    echo ""
    echo "  0. Exit"
    echo ""
    echo -n "Select an option (0-11): "
    
    read choice
    
    case $choice in
        1)
            echo "Starting development servers..."
            ./start-dev.sh
            echo "Press Enter to continue..."
            read
            ;;
        2)
            echo "Stopping development servers..."
            ./stop-dev.sh
            echo "Press Enter to continue..."
            read
            ;;
        3)
            echo "Checking server status..."
            ./test-servers.sh
            echo "Press Enter to continue..."
            read
            ;;
        4)
            echo "Verifying complete setup..."
            ./verify-setup.sh
            echo "Press Enter to continue..."
            read
            ;;
        5)
            echo "Showing project status..."
            ./project-status.sh
            echo "Press Enter to continue..."
            read
            ;;
        6)
            echo "Setting/refreshing Groq API key..."
            ./set-groq-key.sh
            echo "Press Enter to continue..."
            read
            ;;
        7)
            echo "Displaying quick reference guide..."
            less QUICK_REFERENCE.md
            ;;
        8)
            echo "Displaying project overview..."
            less PROJECT_OVERVIEW.md
            ;;
        9)
            echo "Displaying quick start guide..."
            less QUICK_START.md
            ;;
        10)
            echo "Displaying complete setup guide..."
            less COMPLETE_SETUP_GUIDE.md
            ;;
        11)
            echo "Displaying scripts reference..."
            less SCRIPTS_REFERENCE.md
            ;;
        0)
            echo "Goodbye!"
            break
            ;;
        *)
            echo "Invalid option. Press Enter to continue..."
            read
            ;;
    esac
done