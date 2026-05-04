import os
import requests

PINATA_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJhYjYzMTBmMC01MmQ3LTQzOTAtOTI4My1jZTNhZDg5MTRmOGUiLCJlbWFpbCI6Im1pbmh0dWFuLmxlMDgxMEBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwicGluX3BvbGljeSI6eyJyZWdpb25zIjpbeyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJGUkExIn0seyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJOWUMxIn1dLCJ2ZXJzaW9uIjoxfSwibWZhX2VuYWJsZWQiOmZhbHNlLCJzdGF0dXMiOiJBQ1RJVkUifSwiYXV0aGVudGljYXRpb25UeXBlIjoic2NvcGVkS2V5Iiwic2NvcGVkS2V5S2V5IjoiYjRkOTFiZjMwNGZiOWM2ZTEwNGQiLCJzY29wZWRLZXlTZWNyZXQiOiI2N2I1ODc4NWE2ZTNiOTdiYWQ4NTRmMThhNjdmZDdhYjNkZWIyMzkyZmI5OTc0YTJjMjQwMWE1ZTA2ZWVmYzk3IiwiZXhwIjoxODA5MDU1MzA0fQ.rcSv6TmWwHrvVHwnu2HFW52bjTqibVCWR3RJKT6af8M"

def upload(url, name):
    img_data = requests.get(url).content
    files = {
        'file': (f"{name}.jpg", img_data, 'image/jpeg')
    }
    headers = {
        'Authorization': f'Bearer {PINATA_JWT}'
    }
    res = requests.post('https://api.pinata.cloud/pinning/pinFileToIPFS', files=files, headers=headers)
    print(f"{name}: {res.json().get('IpfsHash')}")

upload('https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80', 'car')
upload('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80', 'house')
upload('https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80', 'art')
