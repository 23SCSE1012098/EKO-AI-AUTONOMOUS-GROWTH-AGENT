
import urllib.request
import urllib.error
import json

url = "http://127.0.0.1:8000/actions/C005/approval"

data = json.dumps({
    "status": "Pending"
}).encode("utf-8")

req = urllib.request.Request(
    url,
    data=data,
    headers={"Content-Type": "application/json"},
    method="PUT"
)

try:
    response = urllib.request.urlopen(req)
    print("Status:", response.status)
    print("Response:", response.read().decode())

except urllib.error.HTTPError as error:
    print("Status:", error.code)
    print("Response:", error.read().decode())
