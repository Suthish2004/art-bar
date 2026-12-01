pipeline{
agent any

stages{
stage('check out from github'){
steps{
checkout scm
}
}
stage('build docker'){
steps{
script{
echo "Building Docker image for ART BAR from GitHub source..."
sh "docker build -t art-bar-app:v1 ."
}
}
}
stage('verify build'){
steps{
echo "Docker image built successfully! Ready for deployment."
}
}
}

post{
success{
echo ' Jenkins Pipeline ran successfully using GitHub source code!'
}
failure{
echo 'Pipeline failed! Please check the logs.'
}
}
}
