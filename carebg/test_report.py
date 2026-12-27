import requests

API_URL = "http://localhost:8001/analyzeReport"

file_path = r"C:/Users/Dell/Downloads/sample_blood_test_report.pdf"

try:

    with open(file_path, "rb") as report:

        files = {
            "report": (
                "sample_blood_test_report.pdf",
                report,
                "application/pdf"
            )
        }

        print("Uploading medical report...")

        response = requests.post(
            API_URL,
            files=files,
            timeout=180
        )

        print("\nStatus Code:", response.status_code)

        print("\nAPI Response:")

        print(response.text)

except requests.exceptions.ConnectionError:

    print("ERROR: Flask server is not running.")

except requests.exceptions.Timeout:

    print("ERROR: Request timed out.")

except FileNotFoundError:

    print("ERROR: PDF file not found.")

except Exception as e:

    print("ERROR:", str(e))