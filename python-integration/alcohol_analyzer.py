#!/usr/bin/env python3
import sys
import json
import numpy as np
from datetime import datetime

def analyze_alcohol_levels(data):
    """Analyze alcohol test data using Python libraries"""
    try:
        levels = [float(reading['level']) for reading in data]
        
        analysis = {
            'average': np.mean(levels),
            'max': np.max(levels),
            'min': np.min(levels),
            'std_deviation': np.std(levels),
            'risk_assessment': 'HIGH' if np.mean(levels) > 0.08 else 'LOW',
            'timestamp': datetime.now().isoformat()
        }
        
        return analysis
    except Exception as e:
        return {'error': str(e)}

if __name__ == '__main__':
    # Read JSON data from stdin
    input_data = json.loads(sys.stdin.read())
    result = analyze_alcohol_levels(input_data)
    print(json.dumps(result))